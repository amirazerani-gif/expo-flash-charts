package com.amirgazerani.flashcharts.line.model

import com.amirgazerani.flashcharts.line.records.LineDatasetRecord

/** One data point at full precision. The chart only ever sees small float offsets derived from these. */
internal class DataPoint(val x: Double, val y: Double)

/**
 * A dataset as the view owns it: the style JS sent, plus its points as full-precision Doubles.
 * The chart's entries are always derived from `points`, so rebuilding the chart never loses data.
 */
internal class DatasetModel(val style: LineDatasetRecord) {
    val points: ArrayList<DataPoint> = ArrayList(style.data.map { DataPoint(it.x, it.y) })
}