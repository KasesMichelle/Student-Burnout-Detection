import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function BurnoutGraph({ history }) {
  const data = {
    labels: history.map((_, index) => `Test ${index + 1}`),
    datasets: [
      {
        label: "Burnout Score",
        data: history.map(item => item.score),
        borderColor: "#4f46e5",
        backgroundColor: "rgba(79,70,229,0.2)",
        tension: 0.3
      }
    ]
  };

  return <Line data={data} />;
}

export default BurnoutGraph;