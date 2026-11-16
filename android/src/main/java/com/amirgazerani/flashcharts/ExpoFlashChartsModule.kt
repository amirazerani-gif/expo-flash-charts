package com.amirgazerani.flashcharts

import com.amirgazerani.flashcharts.line.FlashLineChartView
import com.amirgazerani.flashcharts.line.records.AnimationRecord
import com.amirgazerani.flashcharts.line.records.LegendRecord
import com.amirgazerani.flashcharts.line.records.LineDatasetRecord
import com.amirgazerani.flashcharts.line.records.PointRecord
import com.amirgazerani.flashcharts.line.records.StreamingRecord
import com.amirgazerani.flashcharts.line.records.TouchRecord
import com.amirgazerani.flashcharts.line.records.XAxisRecord
import com.amirgazerani.flashcharts.line.records.YAxisRecord
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ExpoFlashChartsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ExpoFlashCharts")

    View(FlashLineChartView::class) {
      Events("onValueSelected", "onNothingSelected")

      Prop("datasets") { view: FlashLineChartView, value: List<LineDatasetRecord> ->
        view.setDatasets(value)
      }
      Prop("xAxis") { view: FlashLineChartView, value: XAxisRecord? ->
        view.setXAxis(value)
      }
      Prop("yAxisLeft") { view: FlashLineChartView, value: YAxisRecord? ->
        view.setYAxisLeft(value)
      }
      Prop("yAxisRight") { view: FlashLineChartView, value: YAxisRecord? ->
        view.setYAxisRight(value)
      }
      Prop("legend") { view: FlashLineChartView, value: LegendRecord? ->
        view.setLegend(value)
      }
      Prop("touch") { view: FlashLineChartView, value: TouchRecord? ->
        view.setTouch(value)
      }
      Prop("animation") { view: FlashLineChartView, value: AnimationRecord? ->
        view.setAnimation(value)
      }

      Prop("streaming") { view: FlashLineChartView, value: StreamingRecord? ->
        view.setStreaming(value)
      }

      // Ref methods: JS calls these on the chart's ref. Each receives the native view first,
      // then the arguments in the order JS passes them.
      AsyncFunction("append") { view: FlashLineChartView, datasetIndex: Int, points: List<PointRecord> ->
        view.append(datasetIndex, points)
      }
      AsyncFunction("setData") { view: FlashLineChartView, datasets: List<LineDatasetRecord> ->
        view.replaceData(datasets)
      }
      AsyncFunction("clear") { view: FlashLineChartView ->
        view.clearData()
      }
      AsyncFunction("moveToX") { view: FlashLineChartView, x: Double ->
        view.moveToX(x)
      }
      AsyncFunction("setVisibleXRange") { view: FlashLineChartView, range: Double ->
        view.setVisibleXRange(range)
      }

      OnViewDidUpdateProps { view: FlashLineChartView ->
        view.applyPendingChanges()
      }
    }
  }
}