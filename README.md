# בית הספר לשחמט

אתר ללימוד שחמט בעברית, עם שלושה מסלולים: ילדים, נוער ומבוגרים.

## הרצה במחשב

צריך [Node.js](https://nodejs.org) גרסה 20 ומעלה.

    npm install
    npm run dev

## העלאה ל-Firebase

    npm run build
    npx firebase-tools login
    npx firebase-tools deploy --only hosting

ההעלאה מחליפה את האתר בכתובת https://ches-academy.web.app. אפשר לחזור לגרסה קודמת במסך Hosting ב-Firebase Console.

## מה נמצא איפה

- `src/data` כל התוכן: שיעורים, סרטונים, חידות, פתיחות, מלכודות, משחקים, ערכים ומילון
- `src/three` הלוח והכלים התלת־ממדיים. `src/sprites` התמונות שנוצרו מהם
- `scripts/make-puzzles.mjs` יוצר חידות מט חדשות
- `src/pages` העמודים, `src/components` הלוח והכלים
- `src/styles.css` העיצוב. הצבעים והגופנים של כל מסלול מוגדרים בראש הקובץ
- `src/lib/engine.js` המחשב שמשחק נגדכם

אחרי שינוי בתוכן מריצים `npm test`. הבדיקה מוודאת שכל המהלכים, החידות והסימונים חוקיים.
