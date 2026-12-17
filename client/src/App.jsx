import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Link,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Box,
  Calendar,
  CheckCircle2,
  FlaskConical,
  Layers,
  MapPin,
  Package,
  Plus,
  Scroll,
  Search,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import api from "./api";

const PRODUCT_META = {
  "Corrugated Boxes": {
    icon: Box,
    tone: "tone-corrugated",
    description: "Heavy-duty 3-ply & 5-ply shipping cartons for safe transit.",
  },
  "Plastic Bottles": {
    icon: FlaskConical,
    tone: "tone-plastic",
    description: "Rigid HDPE & PET containers for liquid and food packaging.",
  },
  "BOPP Bags": {
    icon: ShoppingBag,
    tone: "tone-flexible",
    description: "High-clarity laminated pouches with moisture barrier protection.",
  },
  "Woven PP Sacks": {
    icon: Layers,
    tone: "tone-woven",
    description: "Tear-resistant polypropylene sacks for bulk industrial loads.",
  },
  "Shrink Film": {
    icon: Scroll,
    tone: "tone-flexible",
    description: "Industrial LDPE/polyolefin wrap for palletized bundles.",
  },
};

function formatCurrency(value) {
  return `₹${Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(dateString) {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Layout() {
  const { pathname } = useLocation();

  return (
    <>
      <header className="topbar">
        <div className="container nav">
          <Link className="brand" to="/">
            <span className="brand-mark">
              <Package size={20} />
            </span>
            <span className="brand-text">
              <span className="brand-title">Kypson Mini RFQ Desk</span>
              <span className="brand-sub">B2B Packaging Procurement</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            <Link
              className={`nav-link ${pathname === "/" ? "active" : ""}`}
              to="/"
            >
              Products &amp; RFQs
            </Link>
            <Link className="btn btn-primary btn-sm" to="/rfq/new">
              <Plus size={15} /> Raise RFQ
            </Link>
          </nav>
        </div>
      </header>

      <main className="container main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container">
          Kypson Mini RFQ Desk · B2B packaging procurement &amp; supplier quote comparison
        </div>
      </footer>
    </>
  );
}

function Alert({ children, type = "error" }) {
  if (!children) return null;
  const Icon = type === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div className={`alert ${type}`} role="alert">
      <Icon size={17} style={{ flexShrink: 0, marginTop: 1 }} />
      <span>{children}</span>
    </div>
  );
}

function FieldError({ message }) {
  if (!message) return null;
  return (
    <div className="field-error" role="alert">
      <AlertCircle size={13} />
      <span>{message}</span>
    </div>
  );
}

function ProductsPage() {
  const [data, setData] = useState({
    products: [],
    rfqs: [],
    cities: [],
    totalRfqCount: 0,
  });
  const [cityQuery, setCityQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async (cityFilter = "") => {
    try {
      const params = cityFilter.trim() ? { city: cityFilter.trim() } : {};
      const response = await api.get("/products", { params });
      setData(response.data);
      setError("");
    } catch {
      setError("Cannot connect to the API. Start the backend server and MongoDB.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Debounce city filter requests while typing
    const timer = setTimeout(() => {
      loadData(cityQuery);
    }, 180);
    return () => clearTimeout(timer);
  }, [cityQuery, loadData]);

  const totalQuotesCount = useMemo(
    () => data.rfqs.reduce((sum, rfq) => sum + (rfq.quoteCount || 0), 0),
    [data.rfqs]
  );

  const isFiltered = cityQuery.trim().length > 0;

  return (
    <>
      <section className="hero-card">
        <div>
          <span className="hero-eyebrow">Kypson Marketplace Desk</span>
          <h1>Packaging Products &amp; Active RFQs</h1>
          <p className="hero-desc">
            Select a packaging material to raise a Request for Quote, then collect and compare
            supplier bids automatically ranked by lowest unit price.
          </p>
        </div>

        <div className="hero-right">
          <div className="kpi-strip">
            <div className="kpi-chip">
              <strong>{data.products.length}</strong>
              <span>Products</span>
            </div>
            <div className="kpi-chip">
              <strong>{data.totalRfqCount ?? data.rfqs.length}</strong>
              <span>Total RFQs</span>
            </div>
            <div className="kpi-chip">
              <strong>{totalQuotesCount}</strong>
              <span>Quotes Shown</span>
            </div>
          </div>
          <Link className="btn btn-hero" to="/rfq/new">
            <Plus size={16} /> Raise New RFQ
          </Link>
        </div>
      </section>

      <Alert>{error}</Alert>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Packaging Catalogue</h2>
            <p className="muted">Five core packaging lines ready for quotation requests.</p>
          </div>
          <span className="pill">{data.products.length} seeded products</span>
        </div>

        <div className="products-grid">
          {data.products.map((product) => {
            const meta = PRODUCT_META[product.name] || {
              icon: Package,
              tone: "tone-flexible",
              description: "Standard industrial packaging supply.",
            };
            const ProductIcon = meta.icon;

            return (
              <article className="product-card" key={product._id}>
                <div>
                  <div className="product-top">
                    <span className={`product-icon ${meta.tone}`}>
                      <ProductIcon size={20} />
                    </span>
                    <span className="unit-tag">per {product.unit}</span>
                  </div>
                  <span className="product-category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p className="product-desc">{meta.description}</p>
                </div>

                <Link
                  className="btn btn-soft full"
                  to={`/rfq/new?productId=${product._id}`}
                >
                  Raise RFQ <ArrowRight size={14} />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Existing RFQs</h2>
            <p className="muted">
              Track buyer requests, filter by delivery city, and compare supplier quotes.
            </p>
          </div>

          <div className="filter-bar">
            <div className="search-wrap">
              <Search size={15} className="search-icon" />
              <input
                type="text"
                className="filter-input"
                aria-label="Filter RFQs by delivery city"
                placeholder="Filter by city (e.g. Pune)..."
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
              />
              {cityQuery && (
                <button
                  type="button"
                  className="clear-input-btn"
                  aria-label="Clear city filter"
                  onClick={() => setCityQuery("")}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {data.cities?.length > 0 && (
              <select
                className="filter-select"
                aria-label="Select delivery city"
                value={
                  data.cities.some(
                    (c) => c.toLowerCase() === cityQuery.trim().toLowerCase()
                  )
                    ? data.cities.find(
                        (c) => c.toLowerCase() === cityQuery.trim().toLowerCase()
                      )
                    : ""
                }
                onChange={(e) => setCityQuery(e.target.value)}
              >
                <option value="">All cities ({data.totalRfqCount ?? data.rfqs.length})</option>
                {data.cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            )}

            <span className="pill">
              {isFiltered
                ? `${data.rfqs.length} of ${data.totalRfqCount} matching`
                : `${data.rfqs.length} requests`}
            </span>
          </div>
        </div>

        <div className="card table-card">
          {loading ? (
            <div className="empty-state">
              <p>Loading products and RFQs...</p>
            </div>
          ) : data.rfqs.length > 0 ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>RFQ ID</th>
                    <th>Product</th>
                    <th>Buyer</th>
                    <th>Delivery City</th>
                    <th>Quotes</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data.rfqs.map((rfq) => (
                    <tr key={rfq._id}>
                      <td>
                        <span className="rfq-id">#{rfq._id.slice(-6).toUpperCase()}</span>
                      </td>
                      <td>
                        <span className="cell-main">{rfq.product?.name || "Packaging"}</span>
                        <span className="cell-sub">
                          {Number(rfq.quantity).toLocaleString("en-IN")} {rfq.product?.unit}
                          {rfq.bestPrice != null
                            ? ` · Best: ${formatCurrency(rfq.bestPrice)}`
                            : ""}
                        </span>
                      </td>
                      <td>
                        <span className="cell-main">{rfq.buyerName}</span>
                        <span className="cell-sub">{formatDate(rfq.createdAt)}</span>
                      </td>
                      <td>
                        <span className="city-badge">
                          <MapPin size={12} /> {rfq.deliveryCity}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`quote-badge ${
                            rfq.quoteCount > 0 ? "has-quotes" : "no-quotes"
                          }`}
                        >
                          {rfq.quoteCount}{" "}
                          {rfq.quoteCount === 1 ? "quote" : "quotes"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Link className="table-link" to={`/rfq/${rfq._id}`}>
                          View RFQ <ArrowRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : isFiltered ? (
            <div className="empty-state">
              <div className="empty-icon">
                <MapPin size={22} />
              </div>
              <h3>No RFQs found in &ldquo;{cityQuery.trim()}&rdquo;</h3>
              <p>Try a different city name or clear the filter to view all requests.</p>
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => setCityQuery("")}
              >
                Show all RFQs
              </button>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Package size={22} />
              </div>
              <h3>No RFQs yet</h3>
              <p>Raise the first Request for Quote to start collecting supplier bids.</p>
              <Link className="btn btn-primary" to="/rfq/new">
                <Plus size={15} /> Raise an RFQ
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function validateRfqForm(form) {
  const errors = {};
  const qty = Number(form.quantity);

  if (!form.buyerName.trim()) {
    errors.buyerName = "Buyer name cannot be empty.";
  } else if (form.buyerName.trim().length > 100) {
    errors.buyerName = "Buyer name must be 100 characters or fewer.";
  }

  if (!form.productId) {
    errors.productId = "Please select a packaging product.";
  }

  if (
    form.quantity === "" ||
    !Number.isFinite(qty) ||
    !Number.isInteger(qty) ||
    qty <= 0
  ) {
    errors.quantity = "Quantity must be a whole number greater than 0.";
  }

  if (!form.deliveryCity.trim()) {
    errors.deliveryCity = "Delivery city cannot be empty.";
  } else if (form.deliveryCity.trim().length > 80) {
    errors.deliveryCity = "Delivery city must be 80 characters or fewer.";
  }

  if (form.notes.length > 255) {
    errors.notes = "Notes must be 255 characters or fewer.";
  }

  return errors;
}

function RaiseRfqPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(() => ({
    buyerName: "",
    productId: new URLSearchParams(location.search).get("productId") || "",
    quantity: "",
    deliveryCity: "",
    notes: "",
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get("/products")
      .then((res) => setProducts(res.data.products || []))
      .catch(() => setApiError("Could not load products. Check the backend API."));
  }, []);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === form.productId) || null,
    [products, form.productId]
  );

  function handleChange(e) {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    setApiError("");

    if (fieldErrors[name]) {
      const updatedErrors = validateRfqForm(nextForm);
      setFieldErrors((prev) => ({
        ...prev,
        [name]: updatedErrors[name] || "",
      }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validateRfqForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setApiError("Please fix the highlighted fields before submitting.");
      return;
    }

    setBusy(true);
    setApiError("");
    setFieldErrors({});

    try {
      const res = await api.post("/rfqs", {
        ...form,
        quantity: Number(form.quantity),
      });
      navigate(`/rfq/${res.data.rfqId}`);
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors) {
        setFieldErrors(serverErrors);
      }
      setApiError(err.response?.data?.message || "Could not create RFQ.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="crumb">
        <Link to="/">Products &amp; RFQs</Link>
        <span>/</span>
        <span>Raise RFQ</span>
      </p>

      <section className="form-layout">
        <aside className="card guide-card">
          <p className="page-eyebrow">New Request for Quote</p>
          <h1>Raise a Packaging RFQ</h1>
          <p className="muted">
            Provide your buyer details, target quantity, and delivery city to start
            collecting supplier quotes.
          </p>

          <ul className="step-list">
            <li>
              <span className="step-num">1</span>
              <div>
                <strong>Specify requirements</strong>
                <span>Choose the packaging product, order volume, and destination.</span>
              </div>
            </li>
            <li>
              <span className="step-num">2</span>
              <div>
                <strong>Submit supplier quotes</strong>
                <span>Suppliers enter unit pricing and estimated delivery days.</span>
              </div>
            </li>
            <li>
              <span className="step-num">3</span>
              <div>
                <strong>Compare Best Price</strong>
                <span>Quotes sort lowest-first automatically with a Best Price tag.</span>
              </div>
            </li>
          </ul>

          {selectedProduct && (
            <div className="selected-preview">
              <small>Selected Product · {selectedProduct.category}</small>
              <strong>
                {selectedProduct.name} ({selectedProduct.unit})
              </strong>
            </div>
          )}
        </aside>

        <form className="card form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-card-head">
            <h2>RFQ Details</h2>
            <p className="muted">All fields marked with * are required.</p>
          </div>

          <Alert>{apiError}</Alert>

          <div className="field">
            <label htmlFor="buyerName">
              <span>
                Buyer name <span className="req-star">*</span>
              </span>
            </label>
            <input
              id="buyerName"
              name="buyerName"
              type="text"
              maxLength={100}
              placeholder="e.g. Acme Foods Pvt Ltd"
              value={form.buyerName}
              onChange={handleChange}
              className={fieldErrors.buyerName ? "input-error" : ""}
              aria-invalid={Boolean(fieldErrors.buyerName)}
            />
            <FieldError message={fieldErrors.buyerName} />
          </div>

          <div className="field">
            <label htmlFor="productId">
              <span>
                Product <span className="req-star">*</span>
              </span>
            </label>
            <select
              id="productId"
              name="productId"
              value={form.productId}
              onChange={handleChange}
              className={fieldErrors.productId ? "input-error" : ""}
              aria-invalid={Boolean(fieldErrors.productId)}
            >
              <option value="">Select a packaging product</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.name} — {product.category} ({product.unit})
                </option>
              ))}
            </select>
            <FieldError message={fieldErrors.productId} />
          </div>

          <div className="two-col">
            <div className="field">
              <label htmlFor="quantity">
                <span>
                  Quantity <span className="req-star">*</span>
                </span>
              </label>
              <div className="input-with-suffix">
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="5000"
                  value={form.quantity}
                  onChange={handleChange}
                  className={fieldErrors.quantity ? "input-error" : ""}
                  aria-invalid={Boolean(fieldErrors.quantity)}
                />
                <span className="input-suffix">
                  {selectedProduct?.unit || "units"}
                </span>
              </div>
              <FieldError message={fieldErrors.quantity} />
            </div>

            <div className="field">
              <label htmlFor="deliveryCity">
                <span>
                  Delivery city <span className="req-star">*</span>
                </span>
              </label>
              <input
                id="deliveryCity"
                name="deliveryCity"
                type="text"
                maxLength={80}
                placeholder="e.g. Pune"
                value={form.deliveryCity}
                onChange={handleChange}
                className={fieldErrors.deliveryCity ? "input-error" : ""}
                aria-invalid={Boolean(fieldErrors.deliveryCity)}
              />
              <FieldError message={fieldErrors.deliveryCity} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="notes">
              <span>Notes (optional)</span>
              <span className="char-count">{form.notes.length} / 255</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              maxLength={255}
              placeholder="Dimensions, ply rating, print specs, or delivery timeline..."
              value={form.notes}
              onChange={handleChange}
              className={fieldErrors.notes ? "input-error" : ""}
              aria-invalid={Boolean(fieldErrors.notes)}
            />
            <FieldError message={fieldErrors.notes} />
          </div>

          <div className="form-actions">
            <Link className="btn btn-ghost" to="/">
              Cancel
            </Link>
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? "Creating RFQ..." : "Create RFQ"} <ArrowRight size={15} />
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

function validateQuoteForm(form) {
  const errors = {};
  const price = Number(form.unitPrice);
  const days = Number(form.deliveryDays);

  if (!form.supplierName.trim()) {
    errors.supplierName = "Supplier name cannot be empty.";
  } else if (form.supplierName.trim().length > 100) {
    errors.supplierName = "Supplier name must be 100 characters or fewer.";
  }

  if (form.unitPrice === "" || !Number.isFinite(price) || price <= 0) {
    errors.unitPrice = "Unit price must be greater than 0.";
  }

  if (
    form.deliveryDays === "" ||
    !Number.isFinite(days) ||
    !Number.isInteger(days) ||
    days <= 0
  ) {
    errors.deliveryDays = "Delivery days must be a whole number greater than 0.";
  }

  return errors;
}

function RfqDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState({
    supplierName: "",
    unitPrice: "",
    deliveryDays: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const loadRfq = useCallback(async () => {
    try {
      const res = await api.get(`/rfqs/${id}`);
      setData(res.data);
      setLoadError("");
    } catch (err) {
      setLoadError(err.response?.data?.message || "Could not load RFQ details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRfq();
  }, [loadRfq]);

  function handleChange(e) {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    setFormError("");
    setSuccess("");

    if (fieldErrors[name]) {
      const updatedErrors = validateQuoteForm(nextForm);
      setFieldErrors((prev) => ({
        ...prev,
        [name]: updatedErrors[name] || "",
      }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validateQuoteForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("Please fix the quote validation errors below.");
      setSuccess("");
      return;
    }

    setBusy(true);
    setFormError("");
    setFieldErrors({});
    setSuccess("");

    try {
      const res = await api.post(`/rfqs/${id}/quotes`, {
        supplierName: form.supplierName.trim(),
        unitPrice: Number(form.unitPrice),
        deliveryDays: Number(form.deliveryDays),
      });
      setSuccess(res.data.message);
      setForm({ supplierName: "", unitPrice: "", deliveryDays: "" });
      await loadRfq();
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors) {
        setFieldErrors(serverErrors);
      }
      setFormError(err.response?.data?.message || "Could not submit quote.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="card empty-state">
        <p>Loading RFQ details...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <>
        <Alert>{loadError || "RFQ not found."}</Alert>
        <Link className="btn btn-ghost" to="/">
          <ArrowLeft size={15} /> Back to Products &amp; RFQs
        </Link>
      </>
    );
  }

  const { rfq, quotes } = data;
  const bestQuote = quotes[0] || null;
  const parsedUnitPrice = Number(form.unitPrice);
  const showEstimate =
    form.unitPrice !== "" && Number.isFinite(parsedUnitPrice) && parsedUnitPrice > 0;

  return (
    <>
      <p className="crumb">
        <Link to="/">Products &amp; RFQs</Link>
        <span>/</span>
        <span>RFQ #{rfq._id.slice(-6).toUpperCase()}</span>
      </p>

      <section className="page-header">
        <div>
          <p className="page-eyebrow">
            Request for Quote · {rfq.product?.category}
          </p>
          <h1>{rfq.product?.name}</h1>
          <p className="muted">
            Review buyer requirements, submit supplier offers, and compare quotes cheapest-first.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span className="status-pill">
            {quotes.length === 0
              ? "Open for Quotes"
              : `${quotes.length} ${quotes.length === 1 ? "Quote" : "Quotes"} Received`}
          </span>
          <Link className="btn btn-ghost btn-sm" to="/">
            <ArrowLeft size={14} /> All RFQs
          </Link>
        </div>
      </section>

      <section className="detail-grid">
        <article className="card panel">
          <div className="panel-head">
            <h2>RFQ Requirements</h2>
            <span className="rfq-id">#{rfq._id.slice(-6).toUpperCase()}</span>
          </div>

          <div className="spec-grid">
            <div className="spec-item">
              <small>Buyer</small>
              <strong>{rfq.buyerName}</strong>
            </div>

            <div className="spec-item">
              <small>Product</small>
              <strong>{rfq.product?.name}</strong>
            </div>

            <div className="spec-item">
              <small>Quantity</small>
              <strong>
                {Number(rfq.quantity).toLocaleString("en-IN")} {rfq.product?.unit}
              </strong>
            </div>

            <div className="spec-item">
              <small>Delivery City</small>
              <strong>
                <MapPin size={14} color="#4338ca" /> {rfq.deliveryCity}
              </strong>
            </div>

            <div className="spec-item">
              <small>Created On</small>
              <strong>
                <Calendar size={14} color="#64748b" /> {formatDate(rfq.createdAt)}
              </strong>
            </div>

            <div className="spec-item">
              <small>Pricing Unit</small>
              <strong>Per {rfq.product?.unit}</strong>
            </div>

            <div className="spec-item spec-wide">
              <small>Buyer Notes</small>
              <strong style={{ fontWeight: 500 }}>
                {rfq.notes || "No additional notes provided."}
              </strong>
            </div>
          </div>

          {bestQuote && (
            <div className="best-spotlight">
              <div>
                <span className="best-spotlight-label">
                  <Award size={13} /> Current Best Price
                </span>
                <strong>
                  {bestQuote.supplierName} · {bestQuote.deliveryDays}{" "}
                  {bestQuote.deliveryDays === 1 ? "day" : "days"} delivery
                </strong>
              </div>
              <div className="best-spotlight-price">
                <strong>
                  {formatCurrency(bestQuote.unitPrice)} / {rfq.product?.unit}
                </strong>
                <span>
                  Est. total: {formatCurrency(bestQuote.unitPrice * rfq.quantity)}
                </span>
              </div>
            </div>
          )}
        </article>

        <form className="card panel" onSubmit={handleSubmit} noValidate>
          <div className="panel-head">
            <h2>Add Supplier Quote</h2>
            <span className="muted">Auto-ranked by price</span>
          </div>

          <Alert>{formError}</Alert>
          <Alert type="success">{success}</Alert>

          <div className="field">
            <label htmlFor="supplierName">
              <span>
                Supplier name <span className="req-star">*</span>
              </span>
            </label>
            <input
              id="supplierName"
              name="supplierName"
              type="text"
              maxLength={100}
              placeholder="e.g. BoxMart Packaging"
              value={form.supplierName}
              onChange={handleChange}
              className={fieldErrors.supplierName ? "input-error" : ""}
              aria-invalid={Boolean(fieldErrors.supplierName)}
            />
            <FieldError message={fieldErrors.supplierName} />
          </div>

          <div className="two-col">
            <div className="field">
              <label htmlFor="unitPrice">
                <span>
                  Unit price (₹) <span className="req-star">*</span>
                </span>
              </label>
              <input
                id="unitPrice"
                name="unitPrice"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="11.20"
                value={form.unitPrice}
                onChange={handleChange}
                className={fieldErrors.unitPrice ? "input-error" : ""}
                aria-invalid={Boolean(fieldErrors.unitPrice)}
              />
              <FieldError message={fieldErrors.unitPrice} />
            </div>

            <div className="field">
              <label htmlFor="deliveryDays">
                <span>
                  Delivery days <span className="req-star">*</span>
                </span>
              </label>
              <input
                id="deliveryDays"
                name="deliveryDays"
                type="number"
                min="1"
                step="1"
                placeholder="7"
                value={form.deliveryDays}
                onChange={handleChange}
                className={fieldErrors.deliveryDays ? "input-error" : ""}
                aria-invalid={Boolean(fieldErrors.deliveryDays)}
              />
              <FieldError message={fieldErrors.deliveryDays} />
            </div>
          </div>

          {showEstimate && (
            <div className="estimate-box">
              <span>
                Estimated total ({Number(rfq.quantity).toLocaleString("en-IN")}{" "}
                {rfq.product?.unit})
              </span>
              <strong>{formatCurrency(parsedUnitPrice * rfq.quantity)}</strong>
            </div>
          )}

          <button className="btn btn-primary full" type="submit" disabled={busy}>
            {busy ? "Submitting Quote..." : "Submit Supplier Quote"}{" "}
            <ArrowRight size={15} />
          </button>
        </form>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Supplier Quotes</h2>
            <p className="muted">
              Sorted by unit price (lowest to highest). The lowest quote is marked Best Price.
            </p>
          </div>
          <span className="pill">
            {quotes.length} {quotes.length === 1 ? "quote" : "quotes"}
          </span>
        </div>

        <div className="card table-card">
          {quotes.length > 0 ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Supplier</th>
                    <th>Unit Price</th>
                    <th>Est. Total</th>
                    <th>Delivery Time</th>
                    <th>Submitted</th>
                    <th>Tag</th>
                  </tr>
                </thead>
                <tbody>
                  {quotes.map((quote, index) => {
                    const isBest = index === 0;
                    return (
                      <tr className={isBest ? "best-row" : ""} key={quote._id}>
                        <td>
                          <span className={`rank-num ${isBest ? "top" : ""}`}>
                            {index + 1}
                          </span>
                        </td>
                        <td>
                          <span className="cell-main">{quote.supplierName}</span>
                        </td>
                        <td className="price-cell">
                          {formatCurrency(quote.unitPrice)}
                          <span className="cell-sub" style={{ fontWeight: 500 }}>
                            per {rfq.product?.unit}
                          </span>
                        </td>
                        <td>
                          {formatCurrency(Number(quote.unitPrice) * rfq.quantity)}
                        </td>
                        <td>
                          {quote.deliveryDays}{" "}
                          {quote.deliveryDays === 1 ? "day" : "days"}
                        </td>
                        <td>{formatDate(quote.createdAt)}</td>
                        <td>
                          {isBest ? (
                            <span className="best-badge">
                              <Award size={12} /> Best Price
                            </span>
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Truck size={22} />
              </div>
              <h3>No quotes yet</h3>
              <p>
                Submit the first supplier quote using the form above to compare pricing
                and delivery times.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<ProductsPage />} />
        <Route path="/rfq/new" element={<RaiseRfqPage />} />
        <Route path="/rfq/:id" element={<RfqDetailPage />} />
        <Route
          path="*"
          element={
            <div className="card empty-state">
              <h3>Page not found</h3>
              <p>The page you requested does not exist.</p>
              <Link className="btn btn-primary" to="/">
                Back to Products &amp; RFQs
              </Link>
            </div>
          }
        />
      </Route>
    </Routes>
  );
}
