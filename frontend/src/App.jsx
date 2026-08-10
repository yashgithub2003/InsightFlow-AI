import MainPage from "./components/MainPage";
import logo from "./assets/insightflow-logo.png";

function App() {
  return (
    <div className="min-h-screen w-full bg-gray-200 flex flex-col items-center p-10">

      {/* Project Title */}
      <div className="text-center mb-8">
        {/* Project Title */}
        <img
          src={logo}
          alt="InsightFlow AI"
          className="h-48 w-auto object-contain"
        />
        {/* <h1 className="text-4xl font-bold text-gray-900">
          INSIGHTFLOW AI
        </h1>

        <p className="text-xl font-medium text-gray-600 mt-2">
          Where Questions Become Insights
        </p> */}
      </div>

      {/* Main Application */}
      <MainPage />

    </div>
  );
}

export default App;