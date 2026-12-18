import Navbar from "../components/layout/navbar.component";
import DashboardComponent from "../components/ContentManager/dashboard/DashboardComponent";

const DashboardPage = () => {
  return (
    <div className="cms-admin-page min-h-screen bg-slate-50/60 font-sans antialiased">
      <Navbar title="Dashboard" />
      <main className="  cms-admin-main px-4 py-8 sm:px-6 lg:px-8">
        <DashboardComponent />
      </main>
    </div>
  );
};

export default DashboardPage;
