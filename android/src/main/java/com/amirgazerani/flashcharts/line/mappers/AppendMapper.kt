package com.amirgazerani.flashcharts.line.mappers

import com.amirgazerani.flashcharts.line.model.DataPoint
import com.amirgazerani.flashcharts.line.model.DatasetModel
import com.amirgazerani.flashcharts.line.records.StreamingRecord
import com.github.mikephil.charting.charts.LineChart

/** Points waiting to be added to one dataset. Internal: this never crosses the bridge. */
internal class AppendBatch(val datasetIndex: Int, val points: List<DataPoint>)

/**
 * The flush: adds every batch to the view's model and to the chart's live data, trims and re-applies
 * the viewport when streaming, then recalculates and redraws once.
 * The model is the source of truth (a rebuild reads it); the chart's entries are derived from it here.
 */
internal fun applyAppends(
    chart: LineChart,
    models: List<DatasetModel>,
    timeReference: Double,
    batches: List<AppendBatch>,
    streaming: StreamingRecord? = null
) {
    val live = chart.data
    for (batch in batches) {
        val model = models.getOrNull(batch.datasetIndex) ?: continue // dataset is gone: skip the batch
        model.points.addAll(batch.points)
        // With live data the chart's entries are added too; an empty chart is built from the model below.
        if (live != null) {
            for (point in batch.points) live.addEntry(toEntry(point, timeReference), batch.datasetIndex)
        }
    }
    if (live == null) {
        if (models.none { it.points.isNotEmpty() }) return
        chart.data = buildLineData(models, timeReference) // the first points: the chart was empty
    }
    val data = chart.data ?: return
    streaming?.maxPoints?.let { trimOldPoints(chart, models, it) }
    data.notifyDataChanged()
    chart.notifyDataSetChanged()
    if (streaming != null) applyStreamingViewport(chart, streaming)
    chart.invalidate()
}