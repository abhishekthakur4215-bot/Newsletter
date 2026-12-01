import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

function Pagination({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  itemsPerPage,
  onPageChange,
}: PaginationProps) {

  if (totalItems === 0) return null;

  return (
    <div className="pagination">

      {/* PREVIOUS BUTTON */}

      <button
        className="page-arrow"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft size={21} />
      </button>

      {/* PAGE NUMBERS */}

      {Array.from(
        { length: totalPages },
        (_, index) => (

          <button
            key={index}
            className={`page-number ${
              currentPage === index + 1 ? "active" : ""
            }`}
            onClick={() => onPageChange(index + 1)}
          >
            {index + 1}
          </button>

        )
      )}

      {/* NEXT BUTTON */}

      <button
        className="page-arrow"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next page"
      >
        <ChevronRight size={21} />
      </button>

      {/* SHOWING ITEMS */}

      <span className="showing-text">

        Showing {startIndex + 1}–

        {Math.min(
          startIndex + itemsPerPage,
          totalItems
        )}

        {" "}of {totalItems} items

      </span>

    </div>
  );
}

export default Pagination;
