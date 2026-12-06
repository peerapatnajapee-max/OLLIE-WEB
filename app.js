async function loadDashboard() {
  const statusEl = document.getElementById("status");
  const versionEl = document.getElementById("version");
  const productsEl = document.getElementById("products");
  const countEl = document.getElementById("product-count");

  document.getElementById("year").textContent = new Date().getFullYear();

  try {
    const [statusResponse, productsResponse] = await Promise.all([
      fetch("/api/status"),
      fetch("/api/products")
    ]);

    if (!statusResponse.ok || !productsResponse.ok) {
      throw new Error("API response error");
    }

    const statusData = await statusResponse.json();
    const productData = await productsResponse.json();

    statusEl.textContent = statusData.status.toUpperCase();
    versionEl.textContent = `API version ${statusData.version} · Connected`;
    countEl.textContent = String(productData.products.length);

    productsEl.replaceChildren();
    productData.products.forEach((product) => {
      const item = document.createElement("article");
      item.className = "product-item";

      const name = document.createElement("div");
      name.className = "product-name";
      name.textContent = product.name;

      const description = document.createElement("div");
      description.className = "product-description";
      description.textContent = product.description;

      const price = document.createElement("div");
      price.className = "product-price";
      price.textContent = `฿${Number(product.price).toLocaleString("th-TH")} `;
      const unit = document.createElement("small");
      unit.textContent = "THB";
      price.appendChild(unit);

      item.append(name, description, price);
      productsEl.appendChild(item);
    });
  } catch (error) {
    statusEl.textContent = "OFFLINE";
    statusEl.style.color = "#ff8b9a";
    versionEl.textContent = "ไม่สามารถเชื่อมต่อ API ได้";
    countEl.textContent = "--";
    productsEl.textContent = "โหลดรายการสินค้าไม่สำเร็จ";
    console.error(error);
  }
}

loadDashboard();
