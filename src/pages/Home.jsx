import { useNavigate } from "react-router-dom";
const Home = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <div className="flex justify-between items-center px-8 py-4 bg-white shadow">
        <h1 className="text-xl font-bold text-gray-800">Invoice Generator</h1>

        <button className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center mt-20 px-4">
        <div className="bg-white shadow-lg rounded-xl p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            Welcome 👋
          </h2>

          <p className="text-gray-600 mb-6">adarsh@gmail.com</p>

          <button
            onClick={() => navigate("/invoice")}
            className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-900 transition"
          >
            Create New Invoice
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
