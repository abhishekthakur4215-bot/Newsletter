import { CalendarDays, Eye } from "lucide-react";

import PdfPreview from "./PdfPreview";
import { formatDate } from "../utils/date";

import type { Newsletter } from "../types/newsletter";

interface NewsletterCardProps {
  newsletter: Newsletter;
  onOpen: (id: number) => void;
}

function NewsletterCard({
  newsletter,
  onOpen,
}: NewsletterCardProps) {

  return (
    <article className="newsletter-card">

      {/* PDF COVER PREVIEW */}

<div className="newsletter-image">

  {newsletter.pdf ? (

    <a
      href={newsletter.pdf}
      target="_blank"
      rel="noopener noreferrer"
      className="pdf-preview-link"
      aria-label={`View ${newsletter.title} PDF`}
      onClick={() => onOpen(newsletter.id)}
    >

      <PdfPreview
        pdfUrl={newsletter.pdf}
        title={newsletter.title}
      />

      <div className="pdf-hover-overlay">
        <span>View PDF</span>
      </div>

    </a>

  ) : (

    <div className="no-pdf">
      <p>No PDF Available</p>
    </div>

  )}

</div>

       

      {/* NEWSLETTER DETAILS */}

      <div className="newsletter-details">

        <h3>{newsletter.title}</h3>

        <p className="description">
          {newsletter.description}
        </p>

        <div className="category">
          {newsletter.category}
        </div>

        {/* DATE AND VIEWS */}

        <div className="newsletter-meta">

          <div className="meta-item">

            <CalendarDays size={25} />

            <span>
              {formatDate(newsletter.date)}
            </span>

          </div>

          <div className="meta-item">

            <Eye size={20} />

            <span>
              {newsletter.views} views
            </span>

          </div>

        </div>

      </div>

    </article>
  );
}

export default NewsletterCard;