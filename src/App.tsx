import { FormEvent, useEffect, useState } from 'react';
import {
  LEAD_FORM_ENDPOINT,
  PRODUCT_NAME,
  PURCHASE_URL,
} from './config';

type LeadFormData = {
  parentName: string;
  email: string;
  phone: string;
  childAge: string;
};

type SubmitState = {
  kind: 'idle' | 'success' | 'error';
  message: string;
};

const benefits = [
  {
    title: 'מכינים את הילד בלי להפחיד אותו',
    description:
      'הערכה נותנת לך מילים פשוטות, מדויקות ומרגיעות כדי להסביר מה עומד לקרות בצורה בטוחה.',
  },
  {
    title: 'יוצרים תחושת שליטה גם בבית וגם במרפאה',
    description:
      'מקבלים צעדים קצרים שאפשר ליישם לפני היציאה, בזמן ההמתנה, וברגע עצמו של הבדיקה.',
  },
  {
    title: 'מפחיתים מאבק ובכי סביב האירוע',
    description:
      'במקום לאלתר תחת לחץ, יש לך תסריטי שיחה וכלי הרגעה שמחזיקים את שניכם יציבים יותר.',
  },
  {
    title: 'מתאימים גם לילדים שכבר חוו קושי',
    description:
      'החומרים עוזרים לבנות חוויה מתקנת ועדינה, גם אם כבר הייתה בדיקה שנצרבה כלא נעימה.',
  },
] as const;

const kitIncludes = [
  'מדריך קצר להורה: איך לדבר על הבדיקה בצורה מרגיעה וברורה',
  'דפי הכנה לילד עם שפה פשוטה ותרגילי נשימה קצרים',
  'משפטים מוכנים לרגעי לחץ, סירוב או בכי בדרך למרפאה',
  'טקס הכנה קטן לבית ואודיו מרגיע שאפשר לשלב לפני היציאה',
] as const;

const faqItems = [
  {
    question: 'לאיזה גיל הערכה מתאימה?',
    answer:
      'הערכה נכתבה להורים לילדים בגילאי גן ויסודי, אבל רוב העקרונות יתאימו גם לילדים צעירים או בוגרים יותר עם התאמה קלה בשפה.',
  },
  {
    question: 'האם הערכה מחליפה ייעוץ רפואי או רגשי?',
    answer:
      'לא. זו ערכת הכנה דיגיטלית שמסייעת לך להפחית לחץ ולתת לילד תחושת ביטחון, אבל היא לא מחליפה הנחיה רפואית או טיפול מקצועי.',
  },
  {
    question: 'מתי הכי נכון להשתמש בחומרים?',
    answer:
      'כדאי להתחיל יום או יומיים לפני הבדיקה, ואז לחזור על חלקים קצרים ממנה גם בבוקר הבדיקה ובזמן ההמתנה.',
  },
  {
    question: 'מה קורה אם הילד כבר עבר חוויה קשה סביב בדיקת דם?',
    answer:
      'בדיוק בשביל זה בנינו חלק מהערכה. היא עוזרת לייצר חוויה רכה ומובנית יותר, עם דגש על תיקון תחושת האיום והחזרת תחושת השליטה.',
  },
  {
    question: 'איך מקבלים את הערכה אחרי הרכישה?',
    answer:
      'לאחר הרכישה מתקבל קישור מיידי לערכה הדיגיטלית, כך שאפשר להתחיל להשתמש בה כבר באותו יום.',
  },
] as const;

const initialFormState: LeadFormData = {
  parentName: '',
  email: '',
  phone: '',
  childAge: '',
};

const isPlaceholderEndpoint = (value: string) => value.includes('example.com');

function App() {
  const [formData, setFormData] = useState<LeadFormData>(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<SubmitState>({
    kind: 'idle',
    message: '',
  });

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (reduceMotion.matches) {
      document
        .querySelectorAll<HTMLElement>('.reveal')
        .forEach((element) => element.classList.add('is-visible'));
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
      {
        threshold: 0.2,
      },
    );

    document
      .querySelectorAll<HTMLElement>('.reveal')
      .forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const handleFieldChange = (
    key: keyof LeadFormData,
    value: LeadFormData[keyof LeadFormData],
  ) => {
    setFormData((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.parentName.trim()) {
      return 'כדאי למלא שם הורה כדי שנדע למי לחזור.';
    }

    if (!formData.email.trim()) {
      return 'צריך כתובת אימייל כדי שנוכל לשלוח את פרטי הערכה או לחזור אליך.';
    }

    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);

    if (!isEmailValid) {
      return 'נראה שכתובת האימייל לא מלאה. אפשר לבדוק אותה שוב?';
    }

    return '';
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationMessage = validateForm();
    if (validationMessage) {
      setSubmitState({
        kind: 'error',
        message: validationMessage,
      });
      return;
    }

    if (isPlaceholderEndpoint(LEAD_FORM_ENDPOINT)) {
      setSubmitState({
        kind: 'error',
        message:
          'הטופס מוכן, אבל צריך לעדכן קודם את LEAD_FORM_ENDPOINT בקובץ ההגדרות כדי לחבר אותו לשירות לידים אמיתי.',
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitState({
      kind: 'idle',
      message: '',
    });

    try {
      const response = await fetch(LEAD_FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          productName: PRODUCT_NAME,
          source: 'landing-page',
          submittedAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error('Request failed');
      }

      setSubmitState({
        kind: 'success',
        message:
          'איזה יופי, הפרטים התקבלו. נחזור אליך בקרוב עם פרטים והכוונה להמשך.',
      });
      setFormData(initialFormState);
    } catch {
      setSubmitState({
        kind: 'error',
        message:
          'לא הצלחנו לשלוח את הטופס כרגע. אפשר לנסות שוב בעוד רגע או לעדכן endpoint פעיל בטופס.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <main>
        <section className="hero">
          <div className="hero-glow hero-glow-primary" />
          <div className="hero-glow hero-glow-secondary" />

          <div className="hero-copy">
            <p className="hero-kicker">הכנה רכה לילדים לפני בדיקות דם</p>
            <p className="hero-product">{PRODUCT_NAME}</p>
            <h1>
              להפוך רגע מלחיץ
              <br />
              לחוויה רגועה יותר
            </h1>
            <p className="hero-description">
              ערכה דיגיטלית שמעניקה להורים מילים, כלים ושגרה פשוטה כדי
              להכין את הילד לבדיקה בלי דרמה, בלי הפחדה ובלי לאלתר תחת לחץ.
            </p>

            <div className="hero-actions">
              <a
                className="button button-primary"
                href={PURCHASE_URL}
                target="_blank"
                rel="noreferrer"
              >
                לרכישת הערכה
              </a>
              <a className="button button-secondary" href="#lead-form">
                לקבל פרטים לפני רכישה
              </a>
            </div>

            <p className="hero-caption">
              מתאים להורים שרוצים להיכנס לבדיקה עם יותר שקט, הכנה ושליטה.
            </p>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-visual-core">
              <span>נושמים</span>
              <span>מסבירים</span>
              <span>עוברים את זה יחד</span>
            </div>
            <div className="hero-orbit hero-orbit-one" />
            <div className="hero-orbit hero-orbit-two" />
            <div className="hero-note hero-note-top">פחות התנגדות</div>
            <div className="hero-note hero-note-bottom">יותר ביטחון</div>
          </div>
        </section>

        <section className="section reveal">
          <div className="section-heading">
            <p className="section-tag">למה זה עובד</p>
            <h2>הערכה עוזרת לך להוביל את הרגע במקום להיגרר אחריו</h2>
          </div>

          <div className="benefits-list">
            {benefits.map((benefit, index) => (
              <article className="benefit-item" key={benefit.title}>
                <span className="benefit-index">{`0${index + 1}`}</span>
                <div>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section section-contents reveal">
          <div className="section-heading">
            <p className="section-tag">מה בפנים</p>
            <h2>כל מה שצריך כדי להתכונן בבית, בדרך, וברגע האמת</h2>
          </div>

          <div className="contents-layout">
            <div className="contents-copy">
              <p>
                במקום עוד מידע יבש, הערכה בנויה כמו ליווי קצר ומעשי: צעד
                אחרי צעד, בשפה הורית נעימה, עם דגש על רוגע, בהירות וביטחון.
              </p>
              <p>
                היא עוזרת לך להבין מה לומר, מתי לעצור, ואיך להחזיר לילד
                תחושה שיש סביבו מבוגר שמחזיק את הסיטואציה.
              </p>
            </div>

            <div className="contents-list" aria-label="תכולת הערכה">
              {kitIncludes.map((item) => (
                <div className="contents-item" key={item}>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-faq reveal">
          <div className="section-heading">
            <p className="section-tag">שאלות נפוצות</p>
            <h2>תשובות קצרות לפני שמחליטים</h2>
          </div>

          <div className="faq-list">
            {faqItems.map((item) => (
              <details className="faq-item" key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="section section-form reveal" id="lead-form">
          <div className="lead-copy">
            <p className="section-tag">טופס לידים</p>
            <h2>רוצה לבדוק אם זו הערכה שמתאימה לילד שלך?</h2>
            <p>
              אפשר להשאיר פרטים ונחזור אליך עם מידע נוסף. הטופס כבר מוכן
              לשליחה ל-endpoint חיצוני, כך שכל מה שנשאר הוא לעדכן את כתובת
              השירות בקובץ ההגדרות.
            </p>

            <div className="lead-points" aria-hidden="true">
              <span>עדין</span>
              <span>מעשי</span>
              <span>ללא שפה רפואית מכבידה</span>
            </div>
          </div>

          <form className="lead-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="parentName">שם הורה</label>
            <input
              id="parentName"
              name="parentName"
              type="text"
              autoComplete="name"
              value={formData.parentName}
              onChange={(event) =>
                handleFieldChange('parentName', event.target.value)
              }
              placeholder="איך נוכל לפנות אליך?"
            />

            <label htmlFor="email">אימייל</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={(event) => handleFieldChange('email', event.target.value)}
              placeholder="name@example.com"
            />

            <label htmlFor="phone">טלפון (אופציונלי)</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={formData.phone}
              onChange={(event) => handleFieldChange('phone', event.target.value)}
              placeholder="אם נוח לך שנחזור גם טלפונית"
            />

            <label htmlFor="childAge">גיל הילד (אופציונלי)</label>
            <input
              id="childAge"
              name="childAge"
              type="text"
              value={formData.childAge}
              onChange={(event) =>
                handleFieldChange('childAge', event.target.value)
              }
              placeholder="למשל: 5 או 8"
            />

            <button
              className="button button-primary button-full"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'שולחים...' : 'להשארת פרטים'}
            </button>

            {submitState.kind !== 'idle' ? (
              <p
                className={`form-message ${
                  submitState.kind === 'success'
                    ? 'form-message-success'
                    : 'form-message-error'
                }`}
                role="status"
                aria-live="polite"
              >
                {submitState.message}
              </p>
            ) : null}
          </form>
        </section>

        <section className="section final-cta reveal">
          <p className="section-tag">אפשר להתחיל כבר עכשיו</p>
          <h2>אם הילד חושש מבדיקות דם, לא צריך לחכות לרגע האחרון</h2>
          <p>
            הערכה נבנתה כדי לעזור לך להגיע מוכן יותר, רגוע יותר, ועם מילים
            שמרככות את כל החוויה.
          </p>
          <div className="hero-actions final-actions">
            <a
              className="button button-primary"
              href={PURCHASE_URL}
              target="_blank"
              rel="noreferrer"
            >
              לרכישה מיידית
            </a>
            <a className="button button-secondary" href="#lead-form">
              לדבר איתי לפני
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
