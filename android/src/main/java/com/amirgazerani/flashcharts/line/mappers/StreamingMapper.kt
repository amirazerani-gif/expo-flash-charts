package com.amirgazerani.flashcharts.line.mappers

import com.amirgazerani.flashcharts.line.model.DatasetModel
import com.amirgazerani.flashcharts.line.records.StreamingRecord
import com.github.mikephil.charting.charts.LineChart
import com.github.mikephil.charting.data.LineDataSet

private const val DEFAULT_MAX_FPS = 30

/**
 * Whether a frame may flush pending points. Not streaming: every frame may. Streaming: at most
 * `maxFps` flushes per second, so a frame that comes too soon leaves its points for the next one.
 */
internal fun isFlushDue(frameTimeNanos: Long, lastFlushNanos: Long, config: StreamingRecord?): Boolean {
    if (config == null) return true
    val maxFps = (config.maxFps ?: DEFAULT_MAX_FPS).coerceAtLeast(1)
    return frameTimeNanos - lastFlushNanos >= 1_000_000_000L / maxFps
}

/** Drops the oldest points of every dataset beyond `maxPoints`, from the model and from the chart. */
internal fun trimOldPoints(chart: LineChart, models: List<DatasetModel>, maxPoints: Int) {
    val data = chart.data ?: return
    val limit = maxPoints.coerceAtLeast(1)
    models.forEachIndexed { index, model ->
        val excess = model.points.size - limit
        if (excess <= 0) return@forEachIndexed
        model.points.subList(0, excess).clear()
        val set = data.getDataSetByIndex(index) as? LineDataSet ?: return@forEachIndexed
        val entries = set.values
        val drop = excess.coerceAtMost(entries.size)
        // One new list and one min/max recalculation for the whole trim. Removing the entries one by one
        // (removeFirst) rescans the dataset every time: `excess` full scans per flush.
        set.values = ArrayList(entries.subList(drop, entries.size))
    }
}

/** After new data: re-apply the visible window (it depends on the data range), then follow the newest point. */
internal fun applyStreamingViewport(chart: LineChart, config: StreamingRecord) {
    val data = chart.data ?: return
    // With no points the library has no x range, and a zoom limit computed from it would zoom in for good.
    if (data.entryCount == 0) return
    config.visibleXRange?.takeIf { it > 0 }?.let { chart.setVisibleXRangeMaximum(it.toFloat()) }
    if (config.followLatest == true) chart.moveViewToX(data.xMax)
}