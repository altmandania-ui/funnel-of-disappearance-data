import{b as r}from"./dom-Xx6LenrA.js";/* empty css             */import{r as i,l as t,s as o}from"./lang-DDIsXYYe.js";import{P as h,p as l}from"./parts-BoE-YX-k.js";i();const e=(a,s)=>t==="en"?s:a,n={film:{what:["סרט קצר שנעצר ארבע פעמים. בכל פעם אתם מחליטים מה היא עושה.","A short film that stops four times. Each time, you decide what she does."],facts:["כ־8 דקות · עברית · עם קול","About 8 minutes · in Hebrew · with sound"],go:["לצפות בסרט","Watch the film"]},testimonies:{what:["האנשים האמיתיים שמאחורי המשפטים בסרט, במילים שלהם. והמספרים, עם המקורות.","The real people behind the lines in the film, in their own words. And the numbers, with their sources."],facts:["קריאה, בקצב שלכם · עברית ואנגלית","Reading, at your own pace · Hebrew and English"],go:["לקרוא","Read"]},art:{what:["מיצב נתונים חי: המספרים הופכים לתמונה ולצליל, סצנה אחרי סצנה.","A live data installation: the numbers become image and sound, scene after scene."],facts:["קול חזק והבהובים · עברית ואנגלית","Loud sound and flicker · Hebrew and English"],go:["להיכנס","Enter"]}};r("app").innerHTML=`
  <header class="g-top">
    <p class="g-brand">404</p>
    <p class="g-langs">${["he","en"].map(a=>`<button data-lang="${a}" lang="${a}"${a===t?' aria-current="true"':""}>${a==="he"?"עברית":"English"}</button>`).join("")}</p>
  </header>
  <h1 class="g-title">${e("אדם לא נמצא","Human Not Found")}</h1>
  <p class="g-lead">${e("עבודה על סחר בבני אדם, בשלושה חלקים.","A work about human trafficking, in three parts.")}</p>
  <p class="g-how">${e("זה הסדר המומלץ: קודם הסרט, אחריו העדויות, ובסוף היצירה. אבל הבחירה שלכם. אפשר להתחיל בכל חלק, ולעבור ביניהם בכל רגע דרך התפריט שבראש כל עמוד.","This is the recommended order: the film first, then the testimonies, and the data piece last. But the choice is yours. You can start anywhere, and move between the parts at any moment through the menu at the top of every page.")}</p>
  <ol class="g-parts">
    ${h.map((a,s)=>`<li class="g-part">
      <a class="g-part__link" href="${l(a.id,t)}">
        <span class="g-part__n" aria-hidden="true">0${a.n}</span>
        <span class="g-part__body">
          <span class="g-part__label">${s===0?e("מומלץ להתחיל כאן","Recommended start"):e(`חלק ${a.n}`,`Part ${a.n}`)}</span>
          <span class="g-part__name">${e(a.he,a.en)}</span>
          <span class="g-part__what">${e(...n[a.id].what)}</span>
          <span class="g-part__facts">${e(...n[a.id].facts)}</span>
        </span>
        <span class="g-part__go">${e(...n[a.id].go)} <i aria-hidden="true">${t==="en"?"→":"←"}</i></span>
      </a></li>`).join("")}
  </ol>
  <p class="g-note">${e("העבודה עוסקת בסחר בבני אדם ובעבדות מודרנית. אין בה תמונות קשות.","The work deals with human trafficking and modern slavery. It contains no graphic images.")}</p>`;for(const a of document.querySelectorAll("[data-lang]"))a.addEventListener("click",()=>o(a.dataset.lang));
