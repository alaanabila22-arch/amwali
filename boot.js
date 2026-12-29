// يعمل قبل رسم الصفحة: عند التحديث لا نعرض شاشة الشعار، بل شريط تحميل رفيع
try{if(sessionStorage.getItem('opened'))document.documentElement.classList.add('re');sessionStorage.setItem('opened','1')}catch(e){}
