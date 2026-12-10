// Shape of /api/v1/monitor.
export type MonitorStatus = {
    status: "ok" | "degraded";
    version: string;
    started_at: string;
    uptime_seconds: number;
    runtime: {
        go_version: string;
        cpus: number;
        goroutines: number;
        memory_alloc_bytes: number;
        memory_sys_bytes: number;
    };
    requests: { total: number; server_errors: number; in_flight: number };
    database: { status: "up" | "down"; latency_ms: number };
    live: { subscribers: number };
    alerts: { webhook_configured: boolean };
};
