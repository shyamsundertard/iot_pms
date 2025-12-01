import AlertCard from "../components/AlertCard";

interface Alert {
  id: number;
  message: string;
  level: "danger" | "warning" | "info";
}

export default function AlertsPage() {
  const alerts: Alert[] = [
    { id: 1, message: "High PM2.5 detected!", level: "danger" },
    { id: 2, message: "CO levels rising", level: "warning" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Alerts</h1>

      <div className="space-y-4">
        {alerts.map((a) => (
          <AlertCard key={a.id} alert={{ message: a.message, level: a.level }} />
        ))}
      </div>
    </div>
  );
}
