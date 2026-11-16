package com.amirgazerani.flashcharts.line.records

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class StreamingRecord : Record {
    @Field val maxPoints: Int? = null
    @Field val followLatest: Boolean? = null
    // Double, like the x values it is measured in (milliseconds on a time axis).
    @Field val visibleXRange: Double? = null
    @Field val maxFps: Int? = null
}