import { useEffect, useMemo, useState } from "react";

import { FileUp, Search } from "lucide-react";

import "./App.css";

import { initialNewsletters } from "./data/newsletters";

import type { Newsletter } from "./types/newsletter";

import NewsletterForm from "./components/NewsletterForm";
import NewsletterCard from "./components/NewsletterCard";
import Pagination from "./components/Pagination";

const ITEMS_PER_PAGE = 6;

const loadInitialNewsletters = (): Newsletter[] => {
  try {
    const saved = localStorage.getItem("newsletters");
    if (!saved) return initialNewsletters;

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return initialNewsletters;
    }

    return parsed.map((item) => {
      const newsletter = item as Newsletter;
      return {
        ...newsletter,
        // Blob object URLs are scoped to the document session and become invalid after reload
        pdf:
          typeof newsletter.pdf === "string" &&
          newsletter.pdf.startsWith("blob:")
            ? ""
            : newsletter.pdf,
      };
    });
  } catch {
    return initialNewsletters;
  }
};

const formatMonthOption = (yearMonth: string): string => {
  const date = new Date(`${yearMonth}-01T00:00:00`);
  if (Number.isNaN(date.getTime())) return yearMonth;
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
};

function App() {

  // NEWSLETTER DATA STATE

  const [newsletters, setNewsletters] =
    useState<Newsletter[]>(loadInitialNewsletters);

  // SEARCH AND FILTER STATES

  const [search, setSearch] = useState("");

  const [selectedMonth, setSelectedMonth] =
    useState("all");

  // PAGINATION STATE

  const [currentPage, setCurrentPage] = useState(1);

  // FORM VISIBILITY STATE

  const [showPostForm, setShowPostForm] =
    useState(false);

  // SAVE NEWSLETTER DATA

  useEffect(() => {

    try {
      localStorage.setItem(
        "newsletters",
        JSON.stringify(newsletters)
      );
    } catch {
      // Ignore storage quota or private-browsing errors
    }

  }, [newsletters]);

  // AVAILABLE MONTH OPTIONS

  const monthOptions = useMemo(() => {
    const uniqueMonths = Array.from(
      new Set(
        newsletters
          .map((item) => item.date.slice(0, 7))
          .filter((month) => /^\d{4}-\d{2}$/.test(month))
      )
    );

    return uniqueMonths.sort((a, b) => b.localeCompare(a));
  }, [newsletters]);

  // SEARCH AND MONTH FILTER

  const filteredNewsletters = useMemo(() => {

    const searchText = search.trim().toLowerCase();

    return newsletters.filter((item) => {

      const matchesSearch =
        item.title.toLowerCase().includes(searchText) ||
        item.description.toLowerCase().includes(searchText);

      const matchesMonth =
        selectedMonth === "all" ||
        item.date.slice(0, 7) === selectedMonth;

      return matchesSearch && matchesMonth;

    });

  }, [newsletters, search, selectedMonth]);

  // PAGINATION

  const totalPages = Math.ceil(
    filteredNewsletters.length / ITEMS_PER_PAGE
  );

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(1, totalPages)
  );

  const startIndex =
    (safeCurrentPage - 1) * ITEMS_PER_PAGE;

  const currentNewsletters =
    filteredNewsletters.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );

    // HANDLE CANCEL FORM
const handleCancelForm = () => {
  setShowPostForm(false);
};



  // POST NEWSLETTER FUNCTION

  const handlePostNewsletter = (
    newNewsletter: Newsletter
  ) => {

    setNewsletters((prev) => [
      newNewsletter,
      ...prev,
    ]);

    // RESET SEARCH AND FILTER

    setSearch("");

    setSelectedMonth("all");

    setCurrentPage(1);

    // CLOSE FORM

    setShowPostForm(false);

    alert("Newsletter posted successfully!");

  };

  // PDF OPEN AND VIEW COUNT

  const handlePdfOpen = (id: number) => {

    setNewsletters((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, views: item.views + 1 }
          : item
      )
    );

  };

  // SHOW POST FORM

  if (showPostForm) {

    return (

      <div className="newsletter-page">

        <NewsletterForm
          onCancel={handleCancelForm}
          onPost={handlePostNewsletter}
        />

      </div>

    );

  }

  // MAIN NEWSLETTER PAGE

  return (

    <div className="newsletter-page">

      {/* MAIN HEADING */}

      <h1 className="main-heading">

        <span>Explore MY Bharat</span> Newsletter

      </h1>

      {/* NEWSLETTER SECTION */}

      <section className="newsletter-section">

        <h2>Newsletter</h2>

        {/* SEARCH AND FILTER */}

        <div className="filter-section">

          {/* SEARCH BOX */}

          <div className="search-box">

            <Search size={25} />

            <input
              type="text"
              placeholder="Search newsletters"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />

          </div>

          {/* MONTH FILTER */}

          <div className="month-filter">

            <label htmlFor="month">
              Filter By Month/Year
            </label>

            <select
              id="month"
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setCurrentPage(1);
              }}
            >

              <option value="all">
                All Time
              </option>

              {monthOptions.map((month) => (
                <option key={month} value={month}>
                  {formatMonthOption(month)}
                </option>
              ))}

            </select>

          </div>

        </div>

        {/* NEWSLETTER CARDS */}

        <div className="newsletter-list">

          {currentNewsletters.length > 0 ? (

            currentNewsletters.map((item) => (

              <NewsletterCard
                key={item.id}
                newsletter={item}
                onOpen={handlePdfOpen}
              />

            ))

          ) : (

            <div className="no-results">
              No newsletters found.
            </div>

          )}

        </div>

        {/* PAGINATION */}

        <Pagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          totalItems={filteredNewsletters.length}
          startIndex={startIndex}
          itemsPerPage={ITEMS_PER_PAGE}
          onPageChange={setCurrentPage}
        />

        {/* POST NEWSLETTER BUTTON */}

        <div className="subscribe-container">

          <button
            className="subscribe-btn"
            type="button"
            onClick={() => setShowPostForm(true)}
          >

            <FileUp size={21} />

            Post Newsletter

          </button>

        </div>

      </section>

    </div>

  );
}

export default App;