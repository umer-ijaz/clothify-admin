"use client";

import { Filter, Search } from "lucide-react";
import { FaChevronDown } from "react-icons/fa";

type OrderFiltersProps = {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  cityFilter: string;
  setCityFilter: (value: string) => void;
  uniqueStatuses: string[];
  uniqueCities: string[];
};

export const OrderFilters = ({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  cityFilter,
  setCityFilter,
  uniqueStatuses,
  uniqueCities,
}: OrderFiltersProps) => {
  return (
    <div className="p-4 mb-6 bg-white rounded-lg shadow">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          {/* Status Filter */}
          <div className="relative">
            <label
              htmlFor="status-filter"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Status
            </label>
            <div className="border border-gray-300 rounded-md">
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="block w-full px-3 py-2 pr-14 text-base border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-[url('data:image/svg+xml;utf8,<svg fill=\'%23667eea\' height=\'20\' viewBox=\'0 0 24 24\' width=\'20\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/></svg>')] bg-no-repeat bg-[right_0.75rem_center]"
              >
                <option value="">All Statuses</option>
                {uniqueStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none top-6">
                <Filter className="w-4 h-4 text-gray-400" />
                <FaChevronDown className="w-3 h-3 ml-2 text-gray-500" />
              </div>
            </div>
          </div>

          {/* City Filter */}
          <div className="relative">
            <label
              htmlFor="city-filter"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              City
            </label>
            <div className="border border-gray-300 rounded-md">
              <select
                id="city-filter"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="lock w-full px-3 py-2 pr-14 text-base border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-[url('data:image/svg+xml;utf8,<svg fill=\'%23667eea\' height=\'20\' viewBox=\'0 0 24 24\' width=\'20\' xmlns=\'http://www.w3.org/2000/svg\'><path d=\'M7 10l5 5 5-5z\'/></svg>')] bg-no-repeat bg-[right_0.75rem_center]"
              >
                <option value="">All Cities</option>
                {uniqueCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none top-6">
                <Filter className="w-4 h-4 text-gray-400" />
                <FaChevronDown className="w-3 h-3 ml-2 text-gray-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <label
            htmlFor="search"
            className="block mb-1 text-sm font-medium text-gray-700"
          >
            Search
          </label>
          <div className="relative">
            <input
              type="text"
              id="search"
              placeholder="Search by order ID, customer name, or email"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full py-2 pl-10 pr-3 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
