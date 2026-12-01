import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Gauge,
  LockKeyhole,
  Menu,
  Phone,
  ShieldCheck,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  Booking,
  BookingStatus,
  formatTime,
  isSupabaseConfigured,
  slots,
  supabase,
} from "./supabase";
import "./styles.css";

const localDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const demoBookings: Booking[] = [
  {
    id: "demo-1",
    customer_name: "Alex Morgan",
    phone: "+359 896 303 061",
    bike_brand: "Yamaha",
    bike_model: "MT-09",
    bike_year: "2022",
    problem_description: "Front brake inspection and pad replacement.",
    appointment_date: localDateString(),
    appointment_time: "09:30",
    status: "Confirmed",
  },
];
const statuses: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Motorcycle received",
  "Completed",
  "Cancelled",
];
const statusLabels: Record<BookingStatus | "All", string> = {
  All: "Всички",
  Pending: "Чакащо",
  Confirmed: "Потвърдено",
  "Motorcycle received": "Моторът е приет",
  Completed: "Завършено",
  Cancelled: "Отказано",
};
const labelStatus = (status: BookingStatus | "All") => statusLabels[status];

function App() {
  const [page, setPage] = useState<"home" | "book" | "admin">(
    location.hash === "#admin"
      ? "admin"
      : location.hash === "#book"
        ? "book"
        : "home",
  );
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const onHash = () =>
      setPage(
        location.hash === "#admin"
          ? "admin"
          : location.hash === "#book"
            ? "book"
            : "home",
      );
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = (to: "home" | "book" | "admin") => {
    setMenu(false);
    location.hash = to === "home" ? "" : to;
    setPage(to);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const isInvite =
    location.hash.includes("access_token=") ||
    new URLSearchParams(location.hash.slice(1)).get("type") === "invite";
  if (isInvite) return <SetPassword />;
  if (page === "admin")
    return (
      <>
        <Admin go={go} />
        <Availability />
        <CompletedRecords />
      </>
    );
  return (
    <>
      <header className="nav">
        <button className="brand" onClick={() => go("home")}>
          <span className="brand-mark">M</span>
          <span>
            MARTY PARTY <em>MOTO</em>
          </span>
        </button>
        <button className="menu-btn" onClick={() => setMenu(!menu)}>
          <Menu size={21} />
        </button>
        <nav className={menu ? "open" : ""}>
          <a href="#services" onClick={() => setMenu(false)}>
            Услуги
          </a>
          <a href="#about" onClick={() => setMenu(false)}>
            За нас
          </a>
          <a href="#contact" onClick={() => setMenu(false)}>
            Контакти
          </a>
          <button className="button small" onClick={() => go("book")}>
            Запази час <ArrowRight size={16} />
          </button>
        </nav>
      </header>
      {page === "home" ? <Home go={go} /> : <BookingForm go={go} />}
      <footer>
        <div>
          <span className="brand">
            <span className="brand-mark">M</span>
            <span>
              MARTY PARTY <em>MOTO</em>
            </span>
          </span>
          <p>Сервиз за мотоциклети, ATV и електрически мотори.</p>
        </div>
        <div className="footer-links">
          <span>село Елешница, Елин Пелин</span>
          <a href="tel:+359896303061">+359 896 303 061</a>
          <a href="#admin" onClick={() => go("admin")}>
            Вход за собственик
          </a>
        </div>
      </footer>
    </>
  );
}

function SetPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The passwords do not match.");
    if (!supabase) return setError("Supabase is not configured.");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return setError(error.message);
    setDone(true);
    history.replaceState(null, "", `${location.pathname}#admin`);
  }
  return (
    <main className="admin-login">
      <div className="login-box">
        <span className="brand-mark">M</span>
        <p className="eyebrow">MartyPartyMoto owner access</p>
        <h1>
          Set your
          <br />
          <i>password.</i>
        </h1>
        {done ? (
          <>
            <p>
              Your password is set. You can now sign in to the workshop
              dashboard.
            </p>
            <a className="button submit" href="#admin">
              Open owner login <ArrowRight size={17} />
            </a>
          </>
        ) : (
          <form onSubmit={submit}>
            <label>
              Парола
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </label>
            <label>
              Confirm password
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />
            </label>
            {error && <div className="error">{error}</div>}
            <button className="button submit">
              Set password <ArrowRight size={17} />
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

function Home({ go }: { go: (p: "home" | "book" | "admin") => void }) {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="live-dot" /> МОТОЦИКЛЕТИ · ATV · E-MOTO СЕРВИЗ
          </p>
          <h1>
            Поддържай мотора си
            <br />
            <i>в отлична форма.</i>
          </h1>
          <p className="hero-text">
            Ясна поддръжка и внимателни ремонти за безпроблемни километри.
            Кажи ни от какво има нужда моторът и ще поемем оттам.
          </p>
          <button className="button" onClick={() => go("book")}>
            Запази час <ArrowRight size={17} />
          </button>
          <div className="hero-note">
            <ShieldCheck size={18} />
            <span>
              Всяка заявка се преглежда от механик
              <br />
              <b>Заявката за час е напълно безплатна</b>
            </span>
          </div>
        </div>
        <div className="hero-art">
          <div className="speed-lines" />
          <img
            className="hero-bike-image"
            src="/images/honda-cr125r-outline.png"
            alt="Контур на Honda CR125R от 1996 г."
          />
          <div className="art-label">CR125R / 96</div>
        </div>
      </section>
      <section className="trust-strip">
        <div>
          <b>01</b>
          <span>
            ЧЕСТНА
            <br />
            ДИАГНОСТИКА
          </span>
        </div>
        <div>
          <b>02</b>
          <span>
            КАЧЕСТВЕНИ
            <br />
            ЧАСТИ
          </span>
        </div>
        <div>
          <b>03</b>
          <span>
            СЪЗДАДЕН ЗА
            <br />
            ДЪЛЪГ ЖИВОТ
          </span>
        </div>
        <div className="strip-aside">
          Следим мотора ти, докато не се върне безопасно при теб.
        </div>
      </section>
      <section id="services" className="services">
        <div className="section-head">
          <p className="eyebrow">Какво правим</p>
          <h2>
            Малък сервиз.
            <br />
            <i>Сериозни</i>{" "}стандарти.
          </h2>
          <p>
            От редовна поддръжка до проблеми, които отлагаш — работим фокусирано
            и обясняваме всичко ясно.
          </p>
        </div>
        <div className="service-grid">
          <Service
            icon={<Wrench />}
            num="01"
            title="Поддръжка"
            text="Масла, филтри, вериги, спирачки, гуми и всичко нужно за надеждно каране."
          />
          <Service
            icon={<Gauge />}
            num="02"
            title="Диагностика"
            text="Ясни отговори при лампи, странни шумове и всичко, което не работи както трябва."
          />
          <Service
            icon={<Zap />}
            num="03"
            title="Ремонти"
            text="Прецизна механична и електрическа работа, обяснена преди да започнем."
          />
        </div>
      </section>
      <section id="about" className="quote-section">
        <div className="quote-mark">“</div>
        <blockquote>
          Добрият сервиз е повече от завършен ремонт. Важно е да знаеш точно
          какво се случи с мотора ти.
        </blockquote>
        <p>— СТАНДАРТЪТ MARTY PARTY</p>
      </section>
      <section id="contact" className="contact">
        <div>
          <p className="eyebrow">Когато си готов</p>
          <h2>
            Дай на мотора си
            <br />
            <i>най-доброто.</i>
          </h2>
        </div>
        <div className="contact-card">
          <Clock3 />
          <div>
            <b>Само с предварително записан час</b>
            <span>село Елешница, Елин Пелин · +359 896 303 061</span>
          </div>
          <button className="button" onClick={() => go("book")}>
            Изпрати заявка <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </main>
  );
}
function Service({
  icon,
  num,
  title,
  text,
}: {
  icon: React.ReactNode;
  num: string;
  title: string;
  text: string;
}) {
  return (
    <article className="service">
      <div className="service-top">
        <span className="icon-box">{icon}</span>
        <small>{num}</small>
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      <a href="#book">
        Научи повече <ArrowRight size={14} />
      </a>
    </article>
  );
}

function BookingForm({ go }: { go: (p: "home" | "book" | "admin") => void }) {
  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    bike_brand: "",
    bike_model: "",
    bike_year: "",
    problem_description: "",
    appointment_date: "",
    appointment_time: "",
  });
  const [available, setAvailable] = useState(slots);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const update = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm({ ...form, [e.target.name]: e.target.value });
  useEffect(() => {
    if (!form.appointment_date) return;
    setAvailable([]);
    if (supabase)
      supabase
        .rpc("get_available_slots", { requested_date: form.appointment_date })
        .then(({ data, error }) => {
          if (error) {
            setAvailable([]);
            setError("Свободните часове не могат да се заредят. Опитай отново.");
          } else
            setAvailable(
              (data || []).map((x: { slot: string }) => String(x.slot).slice(0, 5)),
            );
        });
    else setAvailable(slots);
  }, [form.appointment_date]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!Object.values(form).every(Boolean))
      return setError(
        "Попълни всички полета, за да може механикът да се подготви.",
      );
    const selectedDate = new Date(`${form.appointment_date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today)
      return setError("Избери бъдеща дата.");
    setLoading(true);
    if (supabase) {
      const { error } = await supabase.from("bookings").insert(form);
      if (error) {
        setError(
          error.message.includes("unique")
            ? "Този час току-що беше зает. Избери друг свободен час."
            : "Заявката не беше запазена. Опитай отново.",
        );
        setLoading(false);
        return;
      }
    } else {
      await new Promise((r) => setTimeout(r, 500));
    }
    setLoading(false);
    setNotice(
      "Заявката ти е изпратена. Ще се свържем с теб, за да потвърдим часа и да уточним детайлите за мотора.",
    );
    setForm({
      customer_name: "",
      phone: "",
      bike_brand: "",
      bike_model: "",
      bike_year: "",
      problem_description: "",
      appointment_date: "",
      appointment_time: "",
    });
    setAvailable(slots);
  }
  return (
    <main className="booking-page">
      <div className="form-intro">
        <button className="back-link" onClick={() => go("home")}>
          ← Към MartyPartyMoto
        </button>
        <p className="eyebrow">Заявка за сервиз / 01</p>
        <h1>
          Нека оправим
          <br />
          <i>мотора ти.</i>
        </h1>
        <p>
          Сподели най-важното. Ще прегледаме заявката и ще се свържем с теб,
          за да потвърдим часа.
        </p>
        <div className="form-assurance">
          <LockKeyhole size={18} />
          <span>
            Данните ти остават поверителни.
            <br />
            <b>Заявката за час е безплатна.</b>
          </span>
        </div>
      </div>
      <form className="booking-form" onSubmit={submit}>
        <div className="form-section">
          <span className="step">01</span>
          <div>
            <h3>За теб</h3>
            <p>Как да се свържем с теб?</p>
          </div>
          <label>
              Име
            <input
              name="customer_name"
              value={form.customer_name}
              onChange={update}
              placeholder="Alex Morgan"
            />
          </label>
          <label>
              Телефон
            <input
              name="phone"
              value={form.phone}
              onChange={update}
              placeholder="+359 896 303 061"
              type="tel"
            />
          </label>
        </div>
        <div className="form-section">
          <span className="step">02</span>
          <div>
            <h3>Твоят мотор</h3>
            <p>Ти го познаваш най-добре — въведи марка и модел.</p>
          </div>
          <div className="two-col">
            <label>
              Марка
              <input
                name="bike_brand"
                value={form.bike_brand}
                onChange={update}
                placeholder="Yamaha"
              />
            </label>
            <label>
              Модел
              <input
                name="bike_model"
                value={form.bike_model}
                onChange={update}
                placeholder="MT-09"
              />
            </label>
          </div>
          <label>
            Година
            <input
              name="bike_year"
              value={form.bike_year}
              onChange={update}
              placeholder="2022"
              inputMode="numeric"
            />
          </label>
          <label>
            Какъв е проблемът?
            <textarea
              name="problem_description"
              value={form.problem_description}
              onChange={update}
              placeholder="Tell us what you’ve noticed, what you need, or what feels off…"
              rows={4}
            />
          </label>
        </div>
        <div className="form-section">
          <span className="step">03</span>
          <div>
            <h3>Избери час</h3>
            <p>Ще потвърдим часа с теб по телефона.</p>
          </div>
          <label>
            Предпочитана дата
            <input
              name="appointment_date"
              value={form.appointment_date}
              onChange={update}
              type="date"
              lang="bg-BG"
              aria-label="Избери дата за посещение"
              min={localDateString()}
            />
          </label>
          {form.appointment_date && (
            <div className="slot-grid">
              {available.map((s) => (
                <button
                  type="button"
                  key={s}
                  className={
                    form.appointment_time === s ? "slot selected" : "slot"
                  }
                  onClick={() => setForm({ ...form, appointment_time: s })}
                >
                  {formatTime(s)}
                </button>
              ))}
              {available.length === 0 && (
                <p className="muted">
                  Няма свободни часове за тази дата. Избери друг ден.
                </p>
              )}
            </div>
          )}
        </div>
        {error && <div className="error">{error}</div>}
        <button className="button submit" disabled={loading}>
          {loading ? "Изпращане…" : "Изпрати заявка за час"}
          <ArrowRight size={17} />
        </button>
        <p className="fine-print">
          Изпращането на заявка не потвърждава автоматично часа. Ще се обадим
          или ще пишем, за да уточним детайлите.
        </p>
      </form>
      {notice && (
        <div className="modal-backdrop">
          <div className="modal">
            <button className="close" onClick={() => setNotice("")}>
              <X />
            </button>
            <div className="success-icon">
              <Check />
            </div>
            <p className="eyebrow">Заявката е получена</p>
            <h2>Записахме те.</h2>
            <p>{notice}</p>
            <button
              className="button"
              onClick={() => {
                setNotice("");
                go("home");
              }}
            >
              Към началото <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function Admin({ go }: { go: (p: "home" | "book" | "admin") => void }) {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [bookings, setBookings] = useState<Booking[]>(demoBookings);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Booking | null>(null);
  const configured = isSupabaseConfigured;
  useEffect(() => {
    if (supabase)
      supabase.auth.getSession().then(({ data }) => setSession(data.session));
  }, []);
  useEffect(() => {
    if (session && supabase)
      supabase
        .from("bookings")
        .select("*")
        .order("appointment_date")
        .then(({ data }) => data && setBookings(data));
  }, [session]);
  async function login(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!supabase) {
      if (email && password) setSession({ demo: true });
      else setError("Enter the demo credentials to preview the dashboard.");
      return;
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setError(error.message);
    else setSession(data.session);
  }
  async function updateStatus(status: BookingStatus) {
    if (!selected) return;
    if (supabase && session)
      await supabase.from("bookings").update({ status }).eq("id", selected.id);
    const b = { ...selected, status };
    setBookings(bookings.map((x) => (x.id === b.id ? b : x)));
    setSelected(b);
  }
  if (!session)
    return (
      <main className="admin-login">
        <button className="back-link" onClick={() => go("home")}>
          ← Към сайта
        </button>
        <div className="login-box">
          <span className="brand-mark">R</span>
          <p className="eyebrow">Достъп за собственик</p>
          <h1>
            Сервизен
            <br />
            <i>контролен център.</i>
          </h1>
          <p>
            Управлявай заявките, свободните часове и моторите в сервиза.
          </p>
          <form onSubmit={login}>
            <label>
              Имейл
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder={
                  configured ? "owner@redlinemoto.com" : "demo@redline.test"
                }
              />
            </label>
            <label>
              Парола
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="••••••••"
              />
            </label>
            {error && <div className="error">{error}</div>}
            <button className="button submit">
              Вход <ArrowRight size={17} />
            </button>
          </form>
          {!configured && (
            <p className="demo-hint">
              Демо режим: въведи произволен имейл и парола.
            </p>
          )}
        </div>
      </main>
    );
  const filtered =
    filter === "All" ? bookings : bookings.filter((b) => b.status === filter);
  const workshop = bookings.filter((b) => b.status === "Motorcycle received");
  return (
    <main className="dashboard">
      <div className="dash-head">
        <div>
          <button className="back-link" onClick={() => go("home")}>
            ← Публичен сайт
          </button>
          <p className="eyebrow">Табло на собственика</p>
          <h1>
            Добро утро,
            <br />
            <i>да започваме.</i>
          </h1>
        </div>
        <div className="dash-meta">
          <span className="secure">
            <ShieldCheck size={16} /> Защитено табло
          </span>
          <button
            className="button small"
            onClick={() => {
              supabase?.auth.signOut();
              setSession(null);
            }}
          >
            Изход
          </button>
        </div>
      </div>
      <div className="stat-row">
        <div>
            <small>ОТВОРЕНИ ЗАЯВКИ</small>
          <b>
            {
              bookings.filter(
                (b) => !["Completed", "Cancelled"].includes(b.status),
              ).length
            }
          </b>
        </div>
        <div>
            <small>В СЕРВИЗА</small>
          <b>{workshop.length}</b>
        </div>
        <div>
            <small>СЛЕДВАЩ ЧАС</small>
          <b>
            {bookings[0]
              ? new Date(
                  bookings[0].appointment_date + "T12:00",
                ).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })
              : "—"}
          </b>
        </div>
      </div>
      <section className="dash-section">
        <div className="dash-section-head">
          <div>
            <p className="eyebrow">Всички заявки</p>
            <h2>Записвания</h2>
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {["All", ...statuses].map((s) => (
              <option key={s} value={s}>{labelStatus(s as BookingStatus | "All")}</option>
            ))}
          </select>
        </div>
        <div className="booking-list">
          {filtered.map((b) => (
            <button
              className="booking-row"
              key={b.id}
              onClick={() => setSelected(b)}
            >
              <div className="date-block">
                <b>
                  {new Date(b.appointment_date + "T12:00").toLocaleDateString(
                    undefined,
                    { month: "short", day: "numeric" },
                  )}
                </b>
                <span>{formatTime(b.appointment_time)}</span>
              </div>
              <div>
                <b>{b.customer_name}</b>
                <span>
                  {b.bike_brand} {b.bike_model} · {b.phone}
                </span>
              </div>
              <span
                className={
                  "status " + b.status.toLowerCase().replace(/ /g, "-")
                }
              >
                {labelStatus(b.status)}
              </span>
              <ChevronDown size={18} />
            </button>
          ))}
        </div>
      </section>
      <section className="workshop">
        <div>
          <p className="eyebrow">Мотори в сервиза</p>
          <h2>
            Мотори в сервиза <span>{workshop.length}</span>
          </h2>
        </div>
        {workshop.length ? (
          <div className="workshop-cards">
            {workshop.map((b) => (
              <div className="workshop-card" key={b.id}>
                <b>
                  {b.bike_brand} {b.bike_model}
                </b>
                <span>
                  {b.customer_name} · {b.problem_description}
                </span>
                <button onClick={() => setSelected(b)}>
                  Виж заявката <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty">
            Когато заявката бъде отбелязана като „Моторът е приет“, ще се показва
            тук до приключване на ремонта.
          </p>
        )}
      </section>
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)}>
              <X />
            </button>
            <p className="eyebrow">Детайли за заявката</p>
            <h2>{selected.customer_name}</h2>
            <p className="modal-bike">
              {selected.bike_brand} {selected.bike_model} · {selected.bike_year}
            </p>
            <div className="detail-grid">
              <span>
                <small>КОНТАКТ</small>
                {selected.phone}
              </span>
              <span>
                <small>ЧАС</small>
                {selected.appointment_date} at{" "}
                {formatTime(selected.appointment_time)}
              </span>
              <span className="full">
                <small>ОПИСАНИЕ НА ПРОБЛЕМА</small>
                {selected.problem_description}
              </span>
            </div>
            <label>
              Промени статуса
              <select
                value={selected.status}
                onChange={(e) => updateStatus(e.target.value as BookingStatus)}
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>{labelStatus(s)}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

function Availability() {
  const [ready, setReady] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [blocked, setBlocked] = useState<
    { id: string; blocked_date: string; blocked_time: string | null }[]
  >([]);
  const load = () => {
    if (supabase)
      supabase
        .from("blocked_slots")
        .select("id,blocked_date,blocked_time")
        .order("blocked_date")
        .then(({ data }) => data && setBlocked(data));
  };
  useEffect(() => {
    if (!supabase) return;
    supabase.auth
      .getSession()
      .then(({ data }) => setReady(Boolean(data.session)));
    load();
  }, []);
  async function add() {
    if (!date || !supabase) return;
    const { error } = await supabase
      .from("blocked_slots")
      .insert({ blocked_date: date, blocked_time: time || null });
    if (!error) {
      setDate("");
      setTime("");
      load();
    }
  }
  async function remove(id: string) {
    if (supabase) await supabase.from("blocked_slots").delete().eq("id", id);
    setBlocked(blocked.filter((b) => b.id !== id));
  }
  if (!ready) return null;
  return (
    <section className="availability dashboard">
      <div>
        <p className="eyebrow">Контрол на календара</p>
        <h2>Блокирай часове</h2>
        <p className="empty">
          Скрий цял ден или конкретен час от публичния календар.
        </p>
      </div>
      <div className="block-form">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <select value={time} onChange={(e) => setTime(e.target.value)}>
          <option value="">Целият ден</option>
          {slots.map((s) => (
            <option key={s} value={s}>
              {formatTime(s)}
            </option>
          ))}
        </select>
        <button className="button small" onClick={add}>
          Блокирай час
        </button>
      </div>
      <div className="blocked-list">
        {blocked.map((b) => (
          <div key={b.id}>
            <span>
              {b.blocked_date} ·{" "}
              {b.blocked_time ? formatTime(b.blocked_time) : "Целият ден"}
            </span>
          <button onClick={() => remove(b.id)}>Премахни</button>
          </div>
        ))}
      </div>
    </section>
  );
}

function CompletedRecords() {
  const [ready, setReady] = useState(false);
  const [records, setRecords] = useState<Booking[]>([]);
  const load = () => {
    if (supabase)
      supabase
        .from("bookings")
        .select("*")
        .eq("status", "Completed")
        .order("appointment_date", { ascending: false })
        .then(({ data }) => data && setRecords(data));
  };
  useEffect(() => {
    if (!supabase) return;
    supabase.auth
      .getSession()
      .then(({ data }) => setReady(Boolean(data.session)));
    load();
  }, []);
  async function anonymize(id: string) {
    if (
      !supabase ||
      !confirm("Анонимизирай тази завършена заявка? Това не може да се отмени.")
    )
      return;
    const { error } = await supabase
      .from("bookings")
      .update({
        customer_name: "Анонимен клиент",
        phone: "REDACTED",
        bike_brand: "REDACTED",
        bike_model: "REDACTED",
        bike_year: "REDACTED",
        problem_description: "Записът за завършения сервиз е анонимизиран.",
      })
      .eq("id", id)
      .eq("status", "Completed");
    if (!error) load();
  }
  if (!ready || !records.length) return null;
  return (
    <section className="retention dashboard">
      <p className="eyebrow">Съхранение на данни</p>
      <h2>Завършени записи</h2>
      <p className="empty">
        Анонимизирай данните на клиентите, когато вече не са нужни за работа.
      </p>
      {records.map((r) => (
        <div className="retention-row" key={r.id}>
          <span>
            {r.customer_name} · {r.bike_brand} {r.bike_model} ·{" "}
            {r.appointment_date}
          </span>
          <button onClick={() => anonymize(r.id)}>Анонимизирай</button>
        </div>
      ))}
    </section>
  );
}
