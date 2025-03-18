const Navbar = () => {
    return (
        <nav className="bg-gray-900 text-white p-4 flex justify-between items-center shadow-lg">
            <h1 className="text-2xl font-semibold tracking-wide">Admin Panel</h1>

            <input
                type="text"
                placeholder="Search..."
                className="px-3 py-2 w-64 rounded-md bg-gray-800 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            />

            <button className="bg-red-600 px-4 py-2 rounded-md shadow hover:bg-red-700 hover:scale-105 transition">
                Logout
            </button>
        </nav>
    );
};

export default Navbar;
