import { ApplicationInsights } from '@microsoft/applicationinsights-web';

let appInsights = null;

// sets up application insights if a connection string is set
export function initAppInsights() {
  const connectionString = import.meta.env.VITE_APPINSIGHTS_CONNECTION_STRING;
  if (!connectionString) {
    return;
  }

  appInsights = new ApplicationInsights({
    config: {
      connectionString: connectionString,
    },
  });
  appInsights.loadAppInsights();
  appInsights.trackPageView();
}

// sends a metric value to application insights if it is running
export function trackMetric(name, value) {
  if (appInsights) {
    appInsights.trackMetric({ name: name, average: value });
  }
}
