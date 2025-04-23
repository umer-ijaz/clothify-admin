"use client";

type ItemsPerPageSelectorProps = {
  itemsPerPage: number;
  setItemsPerPage: (value: number) => void;
  totalItems: number;
  currentPage: number;
  itemsPerPageOptions?: number[];
};

export const ItemsPerPageSelector = ({
  itemsPerPage,
  setItemsPerPage,
  totalItems,
  currentPage,
  itemsPerPageOptions = [10, 20, 50, 100],
}: ItemsPerPageSelectorProps) => {
  const startItem = totalItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex items-center justify-between mx-2 mb-4">
      <div className="flex items-center space-x-2">
        <label
          htmlFor="items-per-page"
          className="text-sm font-medium text-gray-700"
        >
          Show
        </label>
        <div className="border border-gray-300 rounded-md">
          <select
            id="items-per-page"
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className="block px-3 py-2 text-sm border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            {itemsPerPageOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <span className="text-sm text-gray-700">entries</span>
      </div>

      <div className="text-sm text-gray-700">
        Showing {startItem} to {endItem} of {totalItems} entries
      </div>
    </div>
  );
};
