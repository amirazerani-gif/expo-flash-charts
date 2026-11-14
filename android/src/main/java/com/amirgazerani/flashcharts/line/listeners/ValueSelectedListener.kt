package com.amirgazerani.flashcharts.line.listeners

import com.github.mikephil.charting.data.Entry
import com.github.mikephil.charting.highlight.Highlight
import com.github.mikephil.charting.listener.OnChartValueSelectedListener

/** Turns MPAndroidChart selection callbacks into event payloads. Knows nothing about Expo. */
internal class ValueSelectedListener(
    private val timeReference: () -> Double,
    private val onSelected: (Map<String, Any>) -> Unit,
    private val onCleared: () -> Unit
) : OnChartValueSelectedListener {

    override fun onValueSelected(e: Entry?, h: Highlight?) {
        if (e == null || h == null) return
        onSelected(
            mapOf(
                "datasetIndex" to h.dataSetIndex,
                "x" to e.x.toDouble() + timeReference(), // the chart holds an offset: add it back
                "y" to e.y.toDouble()
            )
        )
    }

    override fun onNothingSelected() = onCleared()
}