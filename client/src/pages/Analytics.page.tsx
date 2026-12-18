import Navbar from "../components/layout/navbar.component";
import AnalyticsComponent from "../components/ContentManager/analytics/AnalyticsComponent";

const AnalyticsPage = () => {
  return (
    <div className="cms-admin-page min-h-screen bg-slate-50/60 font-sans antialiased">
      <Navbar title="Analytics" />
      <main className="cms-admin-main px-4 py-8 sm:px-6 lg:px-8">
        <AnalyticsComponent />
      </main>
    </div>
  );
};

export default AnalyticsPage;
