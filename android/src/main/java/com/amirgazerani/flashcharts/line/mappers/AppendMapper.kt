package com.amirgazerani.flashcharts.line.mappers

import com.github.mikephil.charting.charts.LineChart
import com.github.mikephil.charting.data.Entry

/** Entries waiting to be added to one dataset. Internal: this never crosses the bridge. */
internal class AppendBatch(val datasetIndex: Int, val entries: List<Entry>)

/** Adds every batch to the live data, then recalculates and redraws once. */
internal fun applyAppends(chart: LineChart, batches: List<AppendBatch>) {
    val data = chart.data ?: return
    for (batch in batches) {
        for (entry in batch.entries) data.addEntry(entry, batch.datasetIndex)
    }
    data.notifyDataChanged()
    chart.notifyDataSetChanged()
    chart.invalidate()
}