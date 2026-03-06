import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import RevealOnScroll from "../RevealOnScroll";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [formErrors, setFormErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [honeypot, setHoneypot] = useState("");
  const [announcement, setAnnouncement] = useState("");

  const formRef = useRef(null);
  const messageCount = formData.message.length;
  const maxChars = 1000;
  const minChars = 20;
  const announcementTimerRef = useRef(null);

  // Announce messages for screen readers
  useEffect(() => {
    if (announcement) {
      announcementTimerRef.current = setTimeout(() => {
        setAnnouncement("");
      }, 3000);
    }
    return () => {
      if (announcementTimerRef.current) {
        clearTimeout(announcementTimerRef.current);
      }
    };
  }, [announcement]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = document.getElementById("message");
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [formData.message]);

  // Memoized validation function
  const validateField = useCallback((name, value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const nameRegex = /^[a-zA-Z\s'-]+$/;

    switch (name) {
      case "name":
        if (!value.trim()) return "Name is required";
        if (value.trim().length < 2)
          return "Name must be at least 2 characters";
        if (!nameRegex.test(value))
          return "Name can only contain letters and spaces";
        return "";

      case "email":
        if (!value.trim()) return "Email is required";
        if (!emailRegex.test(value))
          return "Please enter a valid email address";
        return "";

      case "subject":
        if (!value.trim()) return "Subject is required";
        if (value.trim().length < 5)
          return "Subject must be at least 5 characters";
        return "";

      case "message":
        if (!value.trim()) return "Message is required";
        if (value.trim().length < minChars)
          return `Message must be at least ${minChars} characters`;
        if (value.trim().length > maxChars)
          return `Message must be less than ${maxChars} characters`;
        return "";

      default:
        return "";
    }
  }, []);

  // Simplified validation effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const errors = {};
      if (touchedFields.name)
        errors.name = validateField("name", formData.name);
      if (touchedFields.email)
        errors.email = validateField("email", formData.email);
      if (touchedFields.subject)
        errors.subject = validateField("subject", formData.subject);
      if (touchedFields.message)
        errors.message = validateField("message", formData.message);

      setFormErrors(errors);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [formData, touchedFields, validateField]);

  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouchedFields((prev) => ({ ...prev, [name]: true }));
  }, []);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  // Form validation
  const validateForm = useCallback(() => {
    const errors = {};
    ["name", "email", "subject", "message"].forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) errors[field] = error;
    });
    return errors;
  }, [formData, validateField]);

  // Submit to Formspree only (simplified)
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Honeypot check
    if (honeypot) {
      console.log("Spam detected");
      setAnnouncement("Spam detection triggered. Message rejected.");
      return;
    }

    // Mark all fields as touched
    setTouchedFields({ name: true, email: true, subject: true, message: true });

    // Validate all fields
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);

      // Focus first error field
      const firstErrorField = Object.keys(errors)[0];
      document.getElementById(firstErrorField)?.focus();

      // Accessible error announcement
      const errorList = Object.values(errors).join(". ");
      setAnnouncement(`Form has errors: ${errorList}`);
      return;
    }

    setIsSubmitting(true);
    setAnnouncement("Sending your message...");

    try {
      const response = await fetch("https://formspree.io/f/mvzwpzba", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          _replyto: formData.email,
          _subject: `Portfolio Contact: ${formData.subject}`,
        }),
      });

      if (response.ok) {
        setSubmitStatus("success");
        setFormData({ name: "", email: "", subject: "", message: "" });
        setTouchedFields({});
        setAnnouncement(
          "Message sent successfully! I'll get back to you soon.",
        );

        // Create accessible toast notification
        const toast = document.createElement("div");
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        toast.className =
          "fixed bottom-4 right-4 bg-primary text-white px-4 py-2 rounded-lg shadow-lg z-50";
        toast.textContent = "Message sent successfully!";
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 5000);
      } else {
        throw new Error("Submission failed");
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setSubmitStatus("error");
      setAnnouncement("Failed to send message. Please email me directly.");

      // Show fallback contact info
      const toast = document.createElement("div");
      toast.setAttribute("role", "alert");
      toast.setAttribute("aria-live", "assertive");
      toast.className =
        "fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      toast.textContent = "Email me at ms2440218@gmail.com";
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 8000);
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSubmitStatus(null), 3000);
    }
  };

  // Message status for accessibility
  const messageStatus = useMemo(() => {
    if (messageCount === 0) return "empty";
    if (messageCount < minChars) return "too-short";
    if (messageCount <= maxChars) return "good";
    return "too-long";
  }, [messageCount]);

  // Get status announcement for message field
  const getMessageStatusAnnouncement = useCallback(() => {
    if (messageCount === 0) return "";
    if (messageCount < minChars)
      return `Message is ${messageCount} characters. Need ${minChars - messageCount} more.`;
    if (messageCount > maxChars)
      return `Message is ${messageCount} characters. Please remove ${messageCount - maxChars} characters.`;
    return `Message is ${messageCount} characters. Good length.`;
  }, [messageCount]);

  // Simplified contact info with ARIA labels
  const contactInfo = useMemo(
    () => [
      {
        icon: "📧",
        title: "Email",
        value: "ms2440218@gmail.com",
        link: "mailto:ms2440218@gmail.com",
        color: "text-blue-500",
        ariaLabel: "Send email to ms2440218@gmail.com",
      },
      {
        icon: "📱",
        title: "Phone",
        value: "+91 9172048525",
        link: "tel:+919172048525",
        color: "text-green-500",
        ariaLabel: "Call phone number +91 9172048525",
      },
      {
        icon: "📍",
        title: "Location",
        value: "Pune, India",
        link: "https://maps.google.com/?q=Pune",
        color: "text-purple-500",
        ariaLabel: "View location on Google Maps (opens in new tab)",
      },
      {
        icon: "💻",
        title: "GitHub",
        value: "Mahesh1354",
        link: "https://github.com/Mahesh1354",
        color: "text-gray-700 dark:text-gray-300",
        ariaLabel: "Visit GitHub profile (opens in new tab)",
      },
    ],
    [],
  );

  // Simplified social links with ARIA labels
  const socialLinks = useMemo(
    () => [
      {
        name: "LinkedIn",
        url: "https://linkedin.com/in/mahesh-swami-3b4950268",
        icon: "🔗",
        ariaLabel: "Connect on LinkedIn (opens in new tab)",
      },
      {
        name: "GitHub",
        url: "https://github.com/Mahesh1354",
        icon: "🐙",
        ariaLabel: "View GitHub profile (opens in new tab)",
      },
      {
        name: "Twitter",
        url: "https://x.com/MaheshS90384331",
        icon: "🐦",
        ariaLabel: "Follow on Twitter (opens in new tab)",
      },
    ],
    [],
  );

  return (
    <section
      id="contact"
      className="py-16 md:py-24"
      aria-labelledby="contact-heading"
    >
      {/* Screen reader announcer */}
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>

      <div className="container-custom">
        {/* Section Header */}
        <RevealOnScroll>
          <div className="text-center mb-12">
            <span className="text-sm font-semibold tracking-wider text-primary uppercase mb-4 block">
              Get In Touch
            </span>
            <h1
              id="contact-heading"
              className="text-4xl md:text-5xl font-bold mb-4"
            >
              Let's <span className="text-primary">Work Together</span>
            </h1>
            <p className="text-lg text-foreground/70 max-w-3xl mx-auto">
              I'm actively seeking internship opportunities. Let's connect and
              create something amazing!
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Contact Form */}
          <RevealOnScroll delay={100}>
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="text-xl font-bold mb-6">Send a Message</h2>

              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="space-y-4"
                noValidate
                aria-label="Contact form"
              >
                {/* Honeypot - hidden from screen readers */}
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex="-1"
                  />
                </div>

                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium mb-1"
                  >
                    Name{" "}
                    <span className="text-primary" aria-hidden="true">
                      *
                    </span>
                    <span className="sr-only">required</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 transition-all
                      ${
                        formErrors.name && touchedFields.name
                          ? "border-red-500 focus:ring-red-500/20"
                          : "border-border focus:border-primary focus:ring-primary/20"
                      }`}
                    aria-invalid={!!formErrors.name}
                    aria-describedby={
                      formErrors.name ? "name-error" : undefined
                    }
                    aria-required="true"
                  />
                  {formErrors.name && touchedFields.name && (
                    <p
                      id="name-error"
                      className="text-red-500 text-xs mt-1"
                      role="alert"
                    >
                      {formErrors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium mb-1"
                  >
                    Email{" "}
                    <span className="text-primary" aria-hidden="true">
                      *
                    </span>
                    <span className="sr-only">required</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 transition-all
                      ${
                        formErrors.email && touchedFields.email
                          ? "border-red-500 focus:ring-red-500/20"
                          : "border-border focus:border-primary focus:ring-primary/20"
                      }`}
                    aria-invalid={!!formErrors.email}
                    aria-describedby={
                      formErrors.email ? "email-error" : undefined
                    }
                    aria-required="true"
                  />
                  {formErrors.email && touchedFields.email && (
                    <p
                      id="email-error"
                      className="text-red-500 text-xs mt-1"
                      role="alert"
                    >
                      {formErrors.email}
                    </p>
                  )}
                </div>

                {/* Subject */}
                <div>
                  <label
                    htmlFor="subject"
                    className="block text-sm font-medium mb-1"
                  >
                    Subject{" "}
                    <span className="text-primary" aria-hidden="true">
                      *
                    </span>
                    <span className="sr-only">required</span>
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 transition-all
                      ${
                        formErrors.subject && touchedFields.subject
                          ? "border-red-500 focus:ring-red-500/20"
                          : "border-border focus:border-primary focus:ring-primary/20"
                      }`}
                    aria-invalid={!!formErrors.subject}
                    aria-describedby={
                      formErrors.subject ? "subject-error" : undefined
                    }
                    aria-required="true"
                  />
                  {formErrors.subject && touchedFields.subject && (
                    <p
                      id="subject-error"
                      className="text-red-500 text-xs mt-1"
                      role="alert"
                    >
                      {formErrors.subject}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="message" className="text-sm font-medium">
                      Message{" "}
                      <span className="text-primary" aria-hidden="true">
                        *
                      </span>
                      <span className="sr-only">required</span>
                    </label>
                    <span
                      className={`text-xs ${
                        messageStatus === "too-short"
                          ? "text-red-500"
                          : messageStatus === "too-long"
                            ? "text-orange-500"
                            : "text-green-500"
                      }`}
                      aria-label={getMessageStatusAnnouncement()}
                    >
                      {messageCount}/{maxChars}
                    </span>
                  </div>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    rows="4"
                    className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 transition-all resize-none
                      ${
                        formErrors.message && touchedFields.message
                          ? "border-red-500 focus:ring-red-500/20"
                          : "border-border focus:border-primary focus:ring-primary/20"
                      }`}
                    aria-invalid={!!formErrors.message}
                    aria-describedby={
                      formErrors.message ? "message-error" : "message-hint"
                    }
                    aria-required="true"
                  />
                  {formErrors.message && touchedFields.message ? (
                    <p
                      id="message-error"
                      className="text-red-500 text-xs mt-1"
                      role="alert"
                    >
                      {formErrors.message}
                    </p>
                  ) : (
                    <p
                      id="message-hint"
                      className="text-xs text-foreground/60 mt-1"
                    >
                      Min {minChars} characters
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3 rounded-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
                    ${
                      isSubmitting
                        ? "bg-primary/50 cursor-wait"
                        : "bg-primary hover:bg-primary/90 text-white"
                    }`}
                  aria-label={
                    isSubmitting ? "Sending message..." : "Send message"
                  }
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>
          </RevealOnScroll>

          {/* Contact Information */}
          <div className="space-y-6">
            {/* Status Card */}
            <RevealOnScroll delay={200}>
              <div
                className="p-6 bg-card border border-border rounded-xl"
                role="complementary"
                aria-label="Availability status"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden="true">
                    🚀
                  </span>
                  <div>
                    <h2 className="font-bold mb-1">Open for Opportunities</h2>
                    <p className="text-sm text-foreground/70">
                      Seeking internship positions in Full Stack Development.
                    </p>
                    <div className="flex items-center gap-2 mt-3">
                      <span
                        className="w-2 h-2 bg-green-500 rounded-full"
                        aria-hidden="true"
                      ></span>
                      <span className="text-xs">Available Now</span>
                    </div>
                  </div>
                </div>
              </div>
            </RevealOnScroll>

            {/* Contact Cards */}
            <div className="grid sm:grid-cols-2 gap-4">
              {contactInfo.map((info, index) => (
                <RevealOnScroll key={info.title} delay={300 + index * 50}>
                  <a
                    href={info.link}
                    target={
                      info.title === "Location" || info.title === "GitHub"
                        ? "_blank"
                        : "_self"
                    }
                    rel="noopener noreferrer"
                    className="block p-4 bg-card border border-border rounded-xl hover:border-primary/30 transition-all group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    aria-label={info.ariaLabel}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span
                        className={`text-2xl ${info.color}`}
                        aria-hidden="true"
                      >
                        {info.icon}
                      </span>
                      <span
                        className="text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-hidden="true"
                      >
                        →
                      </span>
                    </div>
                    <h3 className="font-medium mb-1">{info.title}</h3>
                    <p className="text-sm text-foreground/80">{info.value}</p>
                    {info.title === "Location" || info.title === "GitHub" ? (
                      <span className="sr-only">(opens in new tab)</span>
                    ) : null}
                  </a>
                </RevealOnScroll>
              ))}
            </div>

            {/* Social Links */}
            <RevealOnScroll delay={400}>
              <div
                className="p-5 bg-card border border-border rounded-xl"
                role="complementary"
                aria-label="Social media links"
              >
                <h3 className="font-medium mb-3">Connect With Me</h3>
                <ul className="flex gap-2" aria-label="Social media profiles">
                  {socialLinks.map((social) => (
                    <li key={social.name}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 p-2 bg-secondary/30 rounded-lg text-center hover:bg-secondary/50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                        aria-label={social.ariaLabel}
                        style={{ minWidth: "44px", minHeight: "44px" }}
                      >
                        <span className="text-xl" aria-hidden="true">
                          {social.icon}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
};

// Add display name for debugging
Contact.displayName = "Contact";

export default React.memo(Contact);
