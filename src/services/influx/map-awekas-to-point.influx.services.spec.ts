import { Point } from "@influxdata/influxdb-client";

import { mapAwekasToPoint } from "./map-awekas-to-point.influx.services";

// Line protocol without the trailing timestamp
const line = (p: Point) => (p.toLineProtocol() || "").replace(/ \d+$/, "");

const measurement = {
  barometer: 1013.2,
  temperature: 17.5,
  dewPoint: 11.2,
  humidity: 66,
  windSpeed: 3.1,
  windGust: 4.5,
  windDirection: 270,
  rain: 0,
  dailyRain: 1.2,
  solarRadiation: 212.9,
  uv: 1,
  indoorTemperature: 22.1,
  indoorHumidity: 50,
};

describe("mapAwekasToPoint maps a measurement to Influx points", () => {
  it("Should create one point per field, tagged with the station", () => {
    const points = mapAwekasToPoint("TORRE01")(measurement);
    expect(points).toHaveLength(13);
    expect(line(points[0])).toBe("barometer,station=TORRE01 value=1013.2");
  });

  it("Should skip fields that are missing (NaN) instead of throwing", () => {
    const points = mapAwekasToPoint("TORRE01")({
      ...measurement,
      barometer: NaN,
      indoorHumidity: NaN,
    });
    const lines = points.map(line);
    expect(points).toHaveLength(11);
    expect(lines.some((l) => l.startsWith("barometer"))).toBe(false);
    expect(lines.some((l) => l.startsWith("indoorHumidity"))).toBe(false);
    expect(lines).toContain("temperature,station=TORRE01 value=17.5");
  });
});
