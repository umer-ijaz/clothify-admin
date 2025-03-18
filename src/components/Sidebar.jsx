import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
    const location = useLocation();

    const menuItems = [
        { name: "Products", path: "/products", icon: "📦" },
        { name: "Orders", path: "/orders", icon: "📜" },
        { name: "Admin Controls", path: "/admin", icon: "⚙️" },
    ];

    return (
        <aside className="w-64 h-screen bg-gray-800 text-white p-6 shadow-lg">
            <nav>
                <ul className="space-y-3">
                    {menuItems.map(({ name, path, icon }) => (
                        <li key={path}>
                            <Link
                                to={path}
                                className={`flex items-center p-3 rounded-lg transition ${location.pathname === path
                                        ? "bg-blue-600"
                                        : "hover:bg-gray-700"
                                    }`}
                            >
                                <span className="mr-3">{icon}</span>
                                {name}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
};

export default Sidebar;
