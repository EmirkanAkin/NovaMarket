import { NavLink } from "react-router-dom";

/** Panel bölümleri. İlk bölümün adresi panelin kendisidir. */
export default function Tabs({ base, tabs }) {
  return (
    <nav aria-label="Yönetim bölümleri" className="no-scrollbar mb-8 flex gap-2 overflow-x-auto py-1">
      {Object.entries(tabs).map(([key, { label }], index) => (
        <NavLink
          key={key}
          to={index === 0 ? base : `${base}/${key}`}
          end
          className={({ isActive }) => `btn shrink-0 ${isActive ? "bg-gray-900 text-white dark:bg-indigo-600" : "btn-quiet"}`}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
