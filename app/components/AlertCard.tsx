interface AlertProps {
    alert: {
      message: string;
      level: "warning" | "danger" | "info";
    };
  }
  
  export default function AlertCard({ alert }: AlertProps) {
    const colors = {
      danger: "bg-red-100 border-red-500 text-red-700",
      warning: "bg-yellow-100 border-yellow-500 text-yellow-700",
      info: "bg-blue-100 border-blue-500 text-blue-700",
    };
  
    return (
      <div className={`p-4 border-l-4 rounded ${colors[alert.level]}`}>
        <p className="font-semibold">{alert.message}</p>
      </div>
    );
  }
  