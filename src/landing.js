(function () {
  const config = window.LANDING_CONFIG || {};
  const productName = config.PRODUCT_NAME || 'ערכת רוגע לבדיקת דם';
  const purchaseUrl = config.PURCHASE_URL || 'https://example.com/purchase';
  const leadFormEndpoint =
    config.LEAD_FORM_ENDPOINT || 'https://example.com/leads';

  const form = document.getElementById('leadForm');
  const message = document.getElementById('formMessage');
  const submitButton = form ? form.querySelector('button[type="submit"]') : null;
  const purchaseLinks = document.querySelectorAll('[data-purchase-link]');
  const productNameTargets = document.querySelectorAll('[data-product-name]');
  const revealTargets = document.querySelectorAll('.reveal');
  const isPlaceholderEndpoint = leadFormEndpoint.indexOf('example.com') !== -1;

  document.title = productName;
  productNameTargets.forEach((target) => {
    target.textContent = productName;
  });

  purchaseLinks.forEach((link) => {
    link.setAttribute('href', purchaseUrl);
  });

  function showMessage(kind, text) {
    if (!message) {
      return;
    }

    message.hidden = false;
    message.textContent = text;
    message.className =
      'form-message ' +
      (kind === 'success' ? 'form-message-success' : 'form-message-error');
  }

  function clearMessage() {
    if (!message) {
      return;
    }

    message.hidden = true;
    message.textContent = '';
    message.className = 'form-message';
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function setupReveal() {
    if (!revealTargets.length) {
      return;
    }

    if (
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      revealTargets.forEach((target) => target.classList.add('is-visible'));
      return;
    }

    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach((target) => target.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    revealTargets.forEach((target) => observer.observe(target));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form || !submitButton) {
      return;
    }

    clearMessage();

    const formData = new FormData(form);
    const payload = {
      parentName: String(formData.get('parentName') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      childAge: String(formData.get('childAge') || '').trim(),
      productName,
      source: 'landing-page',
      submittedAt: new Date().toISOString(),
    };

    if (!payload.parentName) {
      showMessage('error', 'כדאי למלא שם הורה כדי שנדע למי לחזור.');
      return;
    }

    if (!payload.email) {
      showMessage(
        'error',
        'צריך כתובת אימייל כדי שנוכל לשלוח את פרטי הערכה או לחזור אליך.'
      );
      return;
    }

    if (!validateEmail(payload.email)) {
      showMessage(
        'error',
        'נראה שכתובת האימייל לא מלאה. אפשר לבדוק אותה שוב?'
      );
      return;
    }

    if (isPlaceholderEndpoint) {
      showMessage(
        'error',
        'הטופס מוכן, אבל צריך לעדכן קודם את LEAD_FORM_ENDPOINT בקובץ src/config.browser.js כדי לחבר אותו לשירות לידים אמיתי.'
      );
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'שולחים...';

    try {
      const requestBody = new URLSearchParams(payload);

      const response = await fetch(leadFormEndpoint, {
        method: 'POST',
        body: requestBody,
      });

      if (!response.ok) {
        throw new Error('Request failed');
      }

      const responseText = await response.text();
      if (responseText) {
        const result = JSON.parse(responseText);
        if (result.ok === false) {
          throw new Error(result.error || 'Request failed');
        }
      }

      form.reset();
      showMessage(
        'success',
        'איזה יופי, הפרטים התקבלו. נחזור אליך בקרוב עם פרטים והכוונה להמשך.'
      );
    } catch (error) {
      showMessage(
        'error',
        'לא הצלחנו לשלוח את הטופס כרגע. אפשר לנסות שוב בעוד רגע או לעדכן endpoint פעיל בטופס.'
      );
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'להשארת פרטים';
    }
  }

  setupReveal();

  if (form) {
    form.addEventListener('submit', handleSubmit);
  }
})();
