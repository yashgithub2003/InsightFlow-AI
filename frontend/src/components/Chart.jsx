import {
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
  } from "recharts";
  
  const COLORS = [
    "#17324D",
    "#2563EB",
    "#0F766E",
    "#64748B",
    "#D97706",
  ];
  
  function Chart({
    type,
    data,
    dataKey,
    nameKey = "label",
    title,
  }) {
    return (
      <div className="w-full bg-white rounded-lg p-4 shadow">
        <h2 className="text-xl font-semibold mb-4">
          {title}
        </h2>
  
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {type === "bar" && (
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
  
                <XAxis dataKey={nameKey} />
                <YAxis />
  
                <Tooltip />
  
                <Bar
                  dataKey={dataKey}
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            )}
  
            {type === "line" && (
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
  
                <XAxis dataKey={nameKey} />
                <YAxis />
  
                <Tooltip />
  
                <Line
                  type="monotone"
                  dataKey={dataKey}
                  stroke="#2563EB"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            )}
  
            {type === "pie" && (
              <PieChart>
                <Pie
                  data={data}
                  dataKey={dataKey}
                  nameKey={nameKey}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={60}
                  paddingAngle={3}
                >
                  {data?.map((_, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
  
                <Tooltip />
                <Legend />
              </PieChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    );
  }
  
  export default Chart;