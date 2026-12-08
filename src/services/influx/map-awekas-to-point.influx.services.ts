import { Point } from "@influxdata/influxdb-client";

import { Awekas } from "../../models";

// Fields missing from the request are mapped to NaN, which the Influx client
// rejects ("invalid float value"). Skip them so one absent sensor value does
// not discard the whole measurement.
export const mapAwekasToPoint =
  (sensorId: string) =>
  (awekas: Awekas.Awekas): Point[] =>
    (Object.keys(awekas) as (keyof Awekas.Awekas)[])
      .filter((key) => Number.isFinite(awekas[key]))
      .map((key) =>
        new Point(key).tag("station", sensorId).floatField("value", awekas[key])
      );
