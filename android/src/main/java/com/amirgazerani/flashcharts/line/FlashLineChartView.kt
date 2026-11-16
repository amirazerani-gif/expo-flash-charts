package com.amirgazerani.flashcharts.line

import android.content.Context
import android.view.Choreographer
import android.view.ViewGroup
import com.amirgazerani.flashcharts.line.listeners.ValueSelectedListener
import com.amirgazerani.flashcharts.line.mappers.AppendBatch
import com.amirgazerani.flashcharts.line.mappers.applyAppends
import com.amirgazerani.flashcharts.line.mappers.applyLegend
import com.amirgazerani.flashcharts.line.mappers.applyStreamingViewport
import com.amirgazerani.flashcharts.line.mappers.applyTouch
import com.amirgazerani.flashcharts.line.mappers.applyXAxis
import com.amirgazerani.flashcharts.line.mappers.applyYAxis
import com.amirgazerani.flashcharts.line.mappers.buildLineData
import com.amirgazerani.flashcharts.line.mappers.isFlushDue
import com.amirgazerani.flashcharts.line.mappers.playAnimation
import com.amirgazerani.flashcharts.line.model.DataPoint
import com.amirgazerani.flashcharts.line.model.DatasetModel
import com.amirgazerani.flashcharts.line.records.AnimationRecord
import com.amirgazerani.flashcharts.line.records.AxisSide
import com.amirgazerani.flashcharts.line.records.LegendRecord
import com.amirgazerani.flashcharts.line.records.LineDatasetRecord
import com.amirgazerani.flashcharts.line.records.PointRecord
import com.amirgazerani.flashcharts.line.records.StreamingRecord
import com.amirgazerani.flashcharts.line.records.TouchRecord
import com.amirgazerani.flashcharts.line.records.XAxisRecord
import com.amirgazerani.flashcharts.line.records.YAxisRecord
import com.github.mikephil.charting.charts.LineChart
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView

class FlashLineChartView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
    // Let Android measure and lay out the chart child instead of React Native's layout engine.
    override val shouldUseAndroidLayout = true

    // The data this view owns: each dataset's style plus its points at full precision.
    // The chart's entries are always derived from it, so rebuilding the chart never loses points.
    private var models: List<DatasetModel> = emptyList()

    // A `datasets` prop value that has arrived and is not in `models` yet.
    private var pendingRecords: List<LineDatasetRecord>? = null

    // The latest value of every other prop. Props arrive one at a time in no fixed order.
    private var xAxisConfig: XAxisRecord? = null
    private var yAxisLeftConfig: YAxisRecord? = null
    private var yAxisRightConfig: YAxisRecord? = null
    private var legendConfig: LegendRecord? = null
    private var touchConfig: TouchRecord? = null
    private var animationConfig: AnimationRecord? = null
    private var streamingConfig: StreamingRecord? = null

    // True once the chart has been given datasets. With streaming on, `datasets` only seeds the chart once.
    private var seeded = false

    // What changed since the last apply. Legend and touch start dirty so our defaults
    // are written even when the user never passes those props.
    private var dataDirty = false // the chart's data must be rebuilt from `models`
    private var axesDirty = false
    private var legendDirty = true
    private var touchDirty = true
    private var streamingDirty = false

    // Appended points waiting for the next frame. Only ever touched on the UI thread.
    private val pending = ArrayList<AppendBatch>()
    private var flushScheduled = false
    private var lastFlushNanos = 0L

    // Native -> JS events. Each property name must equal its name in Events(...) in the module.
    private val onValueSelected by EventDispatcher()
    private val onNothingSelected by EventDispatcher()

    private val chart = LineChart(context).apply {
        layoutParams = ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        )
        description.isEnabled = false
        setNoDataText("")
    }

    // Android calls this once, just before drawing the next frame, each time we post it.
    private val frameCallback = Choreographer.FrameCallback { frameTimeNanos -> onFrame(frameTimeNanos) }

    init {
        addView(chart)
        chart.setOnChartValueSelectedListener(
            ValueSelectedListener(
                timeReference = { timeReference },
                onSelected = { payload -> onValueSelected(payload) },
                onCleared = { onNothingSelected(emptyMap()) }
            )
        )
    }

    private val timeReference: Double
        get() = xAxisConfig?.timeReference ?: 0.0

    // Prop setters only store the value and mark what needs re-applying.

    fun setDatasets(value: List<LineDatasetRecord>) {
        pendingRecords = value
    }

    fun setXAxis(value: XAxisRecord?) {
        // The chart's entries are offsets from timeReference, so a new reference means rebuilding them.
        if ((value?.timeReference ?: 0.0) != timeReference) dataDirty = true
        xAxisConfig = value
        axesDirty = true
    }

    fun setYAxisLeft(value: YAxisRecord?) {
        yAxisLeftConfig = value
        axesDirty = true
    }

    fun setYAxisRight(value: YAxisRecord?) {
        yAxisRightConfig = value
        axesDirty = true
    }

    fun setLegend(value: LegendRecord?) {
        legendConfig = value
        legendDirty = true
    }

    fun setTouch(value: TouchRecord?) {
        touchConfig = value
        touchDirty = true
    }

    // Animation is an action, not a setting: store it, play it when new data is applied.
    fun setAnimation(value: AnimationRecord?) {
        animationConfig = value
    }

    // Presence is the switch: null means streaming is off, any record (even an empty one) means on.
    fun setStreaming(value: StreamingRecord?) {
        streamingConfig = value
        streamingDirty = true
    }

    /** Called once by Expo after a whole batch of props has been set. */
    fun applyPendingChanges() {
        val records = pendingRecords
        if (records != null) {
            pendingRecords = null
            // With streaming on, `datasets` only seeds the chart: later values are ignored (use ref.setData).
            if (streamingConfig == null || !seeded) adoptRecords(records)
        }

        if (!dataDirty && !axesDirty && !legendDirty && !touchDirty && !streamingDirty) return

        val dataChanged = dataDirty
        // The visible window depends on the data range, so it is re-applied when the data or the config changed.
        val viewportConfig = if (streamingDirty || dataChanged) streamingConfig else null

        if (dataDirty) refreshData()
        if (axesDirty) refreshAxes()
        if (legendDirty) applyLegend(chart.legend, legendConfig)
        if (touchDirty) applyTouch(chart, touchConfig)
        dataDirty = false
        axesDirty = false
        legendDirty = false
        touchDirty = false
        streamingDirty = false

        chart.notifyDataSetChanged() // recompute ranges, offsets and legend from the settings above
        viewportConfig?.let { applyStreamingViewport(chart, it) }

        val animated = dataChanged && playAnimation(chart, animationConfig)
        if (!animated) chart.invalidate()
    }

    // Ref methods. Expo calls these from JS (AsyncFunction in the module), on the UI thread.
    // A throw here becomes a rejected Promise on the JS side.

    /** Entry point of ref.append: validate, convert, queue the points and make sure a flush is coming. */
    fun append(datasetIndex: Int, points: List<PointRecord>) {
        requireData("append")
        if (datasetIndex < 0 || datasetIndex >= models.size) {
            throw IllegalArgumentException(
                "append: datasetIndex $datasetIndex does not exist (the chart has ${models.size} datasets)"
            )
        }
        if (points.isEmpty()) return
        pending.add(AppendBatch(datasetIndex, points.map { DataPoint(it.x, it.y) }))
        scheduleFlush()
    }

    /** ref.setData: replace the datasets and apply right away. */
    fun replaceData(value: List<LineDatasetRecord>) {
        adoptRecords(value)
        applyPendingChanges()
    }

    /** ref.clear: keep the datasets (labels, colors, axes) and drop all their points, queued ones included. */
    fun clearData() {
        pending.clear()
        models.forEach { it.points.clear() }
        dataDirty = true
        applyPendingChanges()
    }

    fun moveToX(x: Double) {
        requireData("moveToX")
        chart.moveViewToX((x - timeReference).toFloat())
    }

    fun setVisibleXRange(range: Double) {
        requireData("setVisibleXRange")
        chart.setVisibleXRangeMaximum(range.toFloat())
        chart.invalidate()
    }

    private fun requireData(method: String) {
        if (models.isEmpty()) {
            throw IllegalStateException("$method: the chart has no data yet, set datasets first")
        }
    }

    /** New datasets arrive (prop or ref): build the models, drop queued points of the old data, mark a rebuild. */
    private fun adoptRecords(records: List<LineDatasetRecord>) {
        pending.clear()
        models = records.map { DatasetModel(it) }
        seeded = true
        dataDirty = true
        axesDirty = true // the right axis can turn on or off depending on the datasets
    }

    // Queue and frame flush

    /** Asks Android for one callback before the next frame, unless one is already coming. */
    private fun scheduleFlush() {
        if (flushScheduled) return
        flushScheduled = true
        Choreographer.getInstance().postFrameCallback(frameCallback)
    }

    private fun onFrame(frameTimeNanos: Long) {
        flushScheduled = false
        if (pending.isEmpty()) return
        if (!isFlushDue(frameTimeNanos, lastFlushNanos, streamingConfig)) {
            scheduleFlush() // too soon for the fps cap: keep the points queued and ask for the next frame
            return
        }
        lastFlushNanos = frameTimeNanos
        val batches = ArrayList(pending)
        pending.clear()
        flushAppends(batches)
    }

    /** Applies batches to the model and the chart in one pass. */
    private fun flushAppends(batches: List<AppendBatch>) {
        applyAppends(chart, models, timeReference, batches, streamingConfig)
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        if (pending.isNotEmpty()) scheduleFlush()
    }

    override fun onDetachedFromWindow() {
        // A frame callback must not outlive the view that posted it.
        Choreographer.getInstance().removeFrameCallback(frameCallback)
        flushScheduled = false
        super.onDetachedFromWindow()
    }

    private fun refreshData() {
        // Datasets without any points are shown as an empty chart (cleared): the library computes
        // nonsense axes for datasets that hold no entries.
        if (models.all { it.points.isEmpty() }) chart.clear() else chart.data = buildLineData(models, timeReference)
    }

    private fun refreshAxes() {
        val usesRightAxis = models.any { it.style.axis == AxisSide.RIGHT }
        applyXAxis(chart.xAxis, xAxisConfig)
        applyYAxis(chart.axisLeft, yAxisLeftConfig, defaultEnabled = true, defaultGridLines = true)
        applyYAxis(chart.axisRight, yAxisRightConfig, defaultEnabled = usesRightAxis, defaultGridLines = false)
    }
}