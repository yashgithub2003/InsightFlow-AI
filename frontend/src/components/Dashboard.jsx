import Chart from "./Chart";

function Dashboard({ data }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {data?.map((visualization, index) => (
        <Chart
          key={`${visualization.type}-${index}`}
          type={visualization.type}
          data={visualization.data}
          dataKey="value"
          nameKey="label"
          title={visualization.title}
        />
      ))}
    </div>
  );
}

export default Dashboard;