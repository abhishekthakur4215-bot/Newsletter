import { useEffect, useRef, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";

import { ChevronLeft, FileUp } from "lucide-react";

import PdfPreview from "./PdfPreview";
import type { Newsletter } from "../types/newsletter";

interface NewsletterFormProps {
  onCancel: () => void;
  onPost: (newsletter: Newsletter) => void;
}

interface FormErrors {
  title: string;
  category: string;
  description: string;
  pdf: string;
}

const MAX_PDF_SIZE = 5 * 1024 * 1024;

const FORM_REQUIRED = {
  title: true,
  category: true,
  description: true,
  pdf: true,
};

function NewsletterForm({
  onCancel,
  onPost,
}: NewsletterFormProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfPreview, setPdfPreview] = useState<string | null>(null);
  const submittedPdfUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (pdfPreview && pdfPreview !== submittedPdfUrlRef.current) {
        URL.revokeObjectURL(pdfPreview);
      }
    };
  }, [pdfPreview]);

  const [errors, setErrors] = useState<FormErrors>({
    title: "",
    category: "",
    description: "",
    pdf: "",
  });

  // PDF UPLOAD FUNCTION

  const handlePdfChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      setPdfFile(null);
      setPdfPreview(null);

      setErrors((prev) => ({
        ...prev,
        pdf: "",
      }));

      return;
    }

    // PDF FORMAT VALIDATION

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setPdfFile(null);
      setPdfPreview(null);

      setErrors((prev) => ({
        ...prev,
        pdf: "Please upload a valid PDF file",
      }));

      event.target.value = "";
      return;
    }

    // PDF SIZE VALIDATION

    if (file.size > MAX_PDF_SIZE) {
  setPdfFile(null);
  setPdfPreview(null);

  setErrors((prev) => ({
    ...prev,
    pdf: "PDF size must not exceed 5 MB",
  }));

  event.target.value = "";
  return;
}

    setPdfFile(file);

    setPdfPreview(URL.createObjectURL(file));

    setErrors((prev) => ({
      ...prev,
      pdf: "",
    }));
  };

  // FORM SUBMIT FUNCTION

 const handleSubmit = (
  event: FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  const newErrors: FormErrors = {
    title:
      FORM_REQUIRED.title && !title.trim()
        ? "Title is required"
        : "",

    category:
      FORM_REQUIRED.category && !category
        ? "Category is required"
        : "",

    description:
      FORM_REQUIRED.description && !description.trim()
        ? "Description is required"
        : "",

    pdf:
      FORM_REQUIRED.pdf && !pdfFile
        ? "PDF is required"
        : errors.pdf,
  };

  setErrors(newErrors);

  if (Object.values(newErrors).some(Boolean)) {
    return;
  }

  const pdfUrl = pdfPreview ?? (pdfFile ? URL.createObjectURL(pdfFile) : "");
  submittedPdfUrlRef.current = pdfUrl || null;

  const newNewsletter: Newsletter = {
    id: Date.now(),
    title: title.trim(),
    description: description.trim(),
    pdf: pdfUrl,
    date: new Date().toLocaleDateString("en-CA"),
    category,
    views: 0,
  };

  onPost(newNewsletter);
};

  return (
    <div className="post-newsletter-page">

      {/* GO BACK BUTTON */}

      <button
        className="go-back-btn"
        type="button"
        onClick={onCancel}
      >
        <ChevronLeft size={20} />
        Go Back
      </button>

      {/* FORM HEADING */}

      <h1 className="write-heading">
        Write
      </h1>

      <h2 className="post-form-title">
        Post Your Newsletter
      </h2>

      {/* NEWSLETTER FORM */}

      <form
        className="post-newsletter-form"
        onSubmit={handleSubmit}
        noValidate
      >

        {/* TITLE */}

        <div className="form-group">

          <label htmlFor="post-title">
            Title <span className="required-star">*</span>
          </label>

          <input
            id="post-title"
            type="text"
            placeholder="Enter newsletter title"
            value={title}
            className={errors.title ? "input-error" : ""}
            onChange={(e) => {
              const value = e.target.value;

              setTitle(value);

              setErrors((prev) => ({
                ...prev,
                title: value.trim()
                  ? ""
                  : "Title is required",
              }));
            }}
          />

          {errors.title && (
            <span className="error-message">
              {errors.title}
            </span>
          )}

        </div>

        {/* CATEGORY */}

        <div className="form-group">

          <label htmlFor="post-category">
            Category <span className="required-star">*</span>
          </label>

          <select
            id="post-category"
            value={category}
            className={errors.category ? "input-error" : ""}
            onChange={(e) => {
              setCategory(e.target.value);

              setErrors((prev) => ({
                ...prev,
                category: e.target.value
                  ? ""
                  : "Category is required",
              }));
            }}
          >
            <option value="">Select Category</option>
            <option value="News Updates">News Updates</option>
            <option value="Youth Activities">Youth Activities</option>
            <option value="Events">Events</option>
            <option value="Announcements">Announcements</option>
            <option value="Other">Other</option>
          </select>

          {errors.category && (
            <span className="error-message">
              {errors.category}
            </span>
          )}

        </div>

        {/* UPLOAD PDF */}

        <div className="form-group">

          <label htmlFor="post-pdf">
  Upload PDF
  {FORM_REQUIRED.pdf && (
    <span className="required-star">*</span>
  )}

  {!FORM_REQUIRED.pdf && (
    <span> (Optional)</span>
  )}
</label>

          <div className={`pdf-upload-box ${errors.pdf ? "input-error" : ""}`}>

            <input
              id="post-pdf"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handlePdfChange}
            />

            <div className="upload-content">

              <FileUp size={32} />

              <p>
                Upload your Newsletter PDF
              </p>

              <span>
                Only PDF files are allowed
              </span>

            </div>

            {/* PDF PREVIEW */}

            {pdfFile && (
              <div className="uploaded-pdf-preview">

                {pdfPreview && (
                  <PdfPreview
                    pdfUrl={pdfPreview}
                    title={pdfFile.name}
                  />
                )}

                <p
                  className="selected-pdf"
                  title={pdfFile.name}
                >
                  Selected: {pdfFile.name}
                </p>

                <p className="pdf-size">
                  File Size:{" "}
                  {(pdfFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>

              </div>
            )}

          </div>

          {errors.pdf && (
            <span className="error-message">
              {errors.pdf}
            </span>
          )}

        </div>

        {/* DESCRIPTION */}

        <div className="form-group">

          <label htmlFor="post-description">
            Description <span className="required-star">*</span>
          </label>

          <textarea
            id="post-description"
            value={description}
            onChange={(e) => {
              const value = e.target.value;

              setDescription(value);

              setErrors((prev) => ({
                ...prev,
                description: value.trim()
                  ? ""
                  : "Description is required",
              }));
            }}
            placeholder="Enter newsletter description"
            maxLength={5000}
            className={errors.description ? "input-error" : ""}
          />

          {errors.description && (
            <span className="error-message">
              {errors.description}
            </span>
          )}

          <div className="character-count">
            {description.length}/5000
          </div>

        </div>

        {/* FORM BUTTONS */}

        <div className="form-buttons">

          <button
            type="button"
            className="cancel-btn"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="post-btn"
          >
            Post
          </button>

        </div>

      </form>

    </div>
  );
}

export default NewsletterForm;