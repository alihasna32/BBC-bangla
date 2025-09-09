// promise -> তিনটা possible state থাকে: pending, resolve(success), reject(error)

// HTML থেকে container element গুলোকে ধরছি
const categoryContainer = document.getElementById("categoryContainer");
const newsContainer = document.getElementById("newsContainer");
const bookmarkContainer = document.getElementById("bookmarkContainer");
const bookmarkCount = document.getElementById('bookmarkCount')
const newsDetailsModal = document.getElementById('news-details-modal')
const modalContainer = document.getElementById('modalContainer')

// bookmark গুলো রাখার জন্য একটা array বানালাম
let bookmarks = [];

// ১. সব category লোড করার জন্য ফাংশন
const loadCategory = () => {
  fetch("https://news-api-fs.vercel.app/api/categories") // API call করা হলো
    .then((res) => res.json()) // Response কে JSON এ convert করা হলো
    .then((data) => {
      const categories = data.categories; // API থেকে category গুলো বের করলাম
      showCategory(categories); // category দেখানোর জন্য ফাংশন কল
    })
    .catch((err) => { // কোনো error হলে এখানে আসবে
      console.log(err);
    });
};

// ২. category গুলো UI তে দেখানোর ফাংশন
const showCategory = (categories) => {
  categories.forEach((cat) => {
    // প্রতিটা category কে li হিসেবে যোগ করছি
    categoryContainer.innerHTML += `
            <li id="${cat.id}" class="hover:border-b-4 hover:border-red-600 border-red-600 cursor-pointer">${cat.title}</li>
        `;
  });

  // categoryContainer এ click করলে কি হবে সেটা handle করা হলো
  categoryContainer.addEventListener("click", (e) => {
    const allLi = document.querySelectorAll("li");
    allLi.forEach((li) => {
      li.classList.remove("border-b-4"); // আগে যে li select ছিল তার border remove করলাম
    });

    if (e.target.localName === "li") {
      showLoading() // loading দেখাও
      e.target.classList.add("border-b-4"); // যেটা select হলো সেটায় border দেখাও
      loadNewsByCategory(e.target.id); // সেই category এর news load করো
    }
  });
};

// ৩. API থেকে কোনো category এর news load করার ফাংশন
const loadNewsByCategory = (categoryId) => {
  fetch(`https://news-api-fs.vercel.app/api/categories/${categoryId}`)
    .then((res) => res.json())
    .then((data) => {
      showNewsByCategory(data.articles); // news গুলো UI তে দেখাও
    })
    .catch((err) => {
       showError() // error হলে error message দেখাও
    });
};

// ৪. UI তে news দেখানোর ফাংশন
const showNewsByCategory = (articles) => {
    
    if(articles.length === 0) { // যদি কোনো article না থাকে
        showEmptyMessage() // empty message দেখাও
       return 
    }
  newsContainer.innerHTML = ""; // আগের news clear করলাম

  // প্রতিটা article এর জন্য UI বানানো
  articles.forEach((article) => {
    newsContainer.innerHTML += `
        <div class="border  border-gray-300 rounded-lg">
            <div>
             <img src="${article.image.srcset[5].url}"/>
            </div>
            <div id="${article.id}" class="p-2">
                <h1 class="font-extrabold">${article.title}</h1>
                <p class="text-sm">${article.time}</p>
                <button class="btn">Bookmark</button>
                <button class="btn">View Details</button>
            </div>
        </div>
        `;
  });
};

// ৫. newsContainer এর মধ্যে event listener দিলাম
newsContainer.addEventListener("click", (e) => {
  if (e.target.innerText === "Bookmark") {
    handleBookmarks(e); // যদি Bookmark button এ click হয়
  }

  if (e.target.innerText === "View Details") {
    handleViewDetails(e) // যদি View Details button এ click হয়
  }
});

// ৬. bookmark handle করার ফাংশন
const handleBookmarks = (e) => {
  const title = e.target.parentNode.children[0].innerText; // title বের করলাম
  const id = e.target.parentNode.id; // article id বের করলাম

  // bookmark array তে push করলাম
  bookmarks.push({
    title: title,
    id: id,
  });

  showBookmarks(bookmarks); // bookmark গুলো UI তে দেখাও
};

// ৭. সব bookmark UI তে দেখানোর ফাংশন
const showBookmarks = (bookmarks) => {
    bookmarkContainer.innerHTML = "" // আগের data clear
    bookmarks.forEach(bookmark => {
        bookmarkContainer.innerHTML += `
        <div class="border my-2 p-1">
            <h1>${bookmark.title}</h1>
            <button onclick="handleDeleteBookmark('${bookmark.id}')" class="btn btn-xs">Delete</button>
        </div>
        `
    })

    bookmarkCount.innerText = bookmarks.length // কতগুলো bookmark আছে তা দেখাও
};

// ৮. bookmark delete করার ফাংশন
const handleDeleteBookmark = (bookmarkId) => {
   const filteredBookmarks =  bookmarks.filter(bookmark => bookmark.id !== bookmarkId)
   bookmarks = filteredBookmarks
   showBookmarks(bookmarks) // delete করার পর নতুন bookmark দেখাও
} 

// ৯. view details handle করার ফাংশন
handleViewDetails = (e) => {
const id = e.target.parentNode.id;
  
  fetch(`https://news-api-fs.vercel.app/api/news/${id}`) // specific news fetch
  .then(res=> res.json())
  .then(data => {
    showDetailsNews(data.article) // modal এ show করো
  })
  .catch(err => {
    console.log(err)
  })
}

// ১০. modal এ news details দেখানোর ফাংশন
const showDetailsNews = (article) => {
    newsDetailsModal.showModal() // modal open করলাম
    modalContainer.innerHTML = `
            <h1>${article.title}</h1>
            <img src="${article.images[0].url}"/>
            <p>${article.content.join("")}</p>
    `
}

// ১১. loading message দেখানোর ফাংশন
const showLoading = () => {
    newsContainer.innerHTML = `
     <div class="bg-green-500 p-3 ">Loading...</div>
    `
}

// ১২. error message দেখানোর ফাংশন
const showError = () => {
    newsContainer.innerHTML = `
     <div class="bg-red-500 p-3 ">Something went wrong</div>
    `
}

// ১৩. empty category message দেখানোর ফাংশন
const showEmptyMessage = () => {
          newsContainer.innerHTML = `
     <div class="bg-orange-500 p-3 ">No news found for this category</div>
    `
}

// শুরুতেই category এবং main category এর news load করা হলো
loadCategory();
loadNewsByCategory("main");
