import React, { useState, useEffect } from 'react';

// 1. 类型定义
interface Product {
  id: string; title: string; priceJpy: number; priceCny: string;
  imageUrl: string; isSold: boolean;
}

export default function App() {
  const [keyword, setKeyword] = useState('ぬいぐるみ');
  const [inputValue, setInputValue] = useState('ぬいぐるみ');
  const [products, setProducts] = useState<Product[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const pageSize = 120;
  // 根据搜索结果计算页数，最大限制15万页
  const totalPages = Math.min(Math.ceil(totalCount / pageSize), 150000) || 1;

  const handleSearch = async (searchKey: string, page: number = 1) => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:8080/api/search?keyword=${encodeURIComponent(searchKey)}&page=${page}`);
      const data = await res.json();
      setProducts(data.items);
      setTotalCount(data.total); // 更新总数以动态计算页码
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { handleSearch(keyword, 1); }, [keyword]);

  const goHome = () => {
    setKeyword('ぬいぐるみ');
    setInputValue('ぬいぐるみ');
    setCurrentPage(1);
  };

  const buyOnOurPlatform = (id: string) => {
    // 这里修改为你自己的平台下单页面地址
    window.location.href = `https://your-platform.com/buy?mercariId=${id}`;
  };

  return (
    <div className="app-container">
      {/* 顶部导航 */}
      <header className="navbar">
        <div className="logo" onClick={goHome} style={{cursor: 'pointer'}}>日淘君首页</div>
        <div className="search-bar">
          <input value={inputValue} onChange={e => setInputValue(e.target.value)} onKeyDown={e => e.key === 'Enter' && setKeyword(inputValue)} />
          <button onClick={() => setKeyword(inputValue)}>检索</button>
        </div>
      </header>

      {/* 商品列表 */}
      <main className="content">
        {loading ? <div className="loader">加载中...</div> : (
          <div className="grid">
            {products.map(item => (
              <div key={item.id} className="card" onClick={() => setSelectedProduct(item)}>
                <div className="img-wrap">
                  {item.isSold && <span className="sold">SOLD</span>}
                  <img src={item.imageUrl} alt={item.title} className={item.isSold ? 'gray' : ''} />
                </div>
                <div className="info">
                  <h3>{item.title}</h3>
                  <p className="price">¥{item.priceCny}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 弹窗逻辑 */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setSelectedProduct(null)}>×</button>
            <img src={selectedProduct.imageUrl} alt="" />
            <div className="details">
              <h2>{selectedProduct.title}</h2>
              <div className="price-tag">
                <span className="cny">¥{selectedProduct.priceCny}</span>
                <span className="jpy">{selectedProduct.priceJpy} JPY</span>
              </div>
              <button className="buy-btn" onClick={() => buyOnOurPlatform(selectedProduct.id)}>
                {selectedProduct.isSold ? '查看类似商品' : '立即下单'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 分页 */}
      <footer className="pagination">
        <button disabled={currentPage <= 1} onClick={() => handleSearch(keyword, currentPage - 1)}>上一页</button>
        <span>第 {currentPage} / {totalPages} 页</span>
        <button disabled={currentPage >= totalPages} onClick={() => handleSearch(keyword, currentPage + 1)}>下一页</button>
      </footer>

      <style>{`
        .navbar { background: #ff4081; padding: 15px; display: flex; align-items: center; justify-content: space-between; color: white; position: sticky; top: 0; z-index: 10; }
        .logo { font-weight: bold; font-size: 20px; }
        .search-bar input { padding: 8px; border-radius: 4px; border: none; width: 250px; }
        .search-bar button { padding: 8px 15px; margin-left: 5px; background: #333; color: white; border: none; border-radius: 4px; }
        
        .content { padding: 20px; max-width: 1200px; margin: 0 auto; }
        .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 15px; }
        .card { background: white; border-radius: 8px; overflow: hidden; cursor: pointer; transition: 0.2s; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
        .card:hover { transform: translateY(-5px); }
        .img-wrap { width: 100%; aspect-ratio: 1; position: relative; }
        .img-wrap img { width: 100%; height: 100%; object-fit: cover; }
        .gray { filter: grayscale(1); }
        .sold { position: absolute; top: 5px; left: 5px; background: rgba(0,0,0,0.7); color: white; padding: 2px 5px; font-size: 10px; }
        .info { padding: 10px; }
        .info h3 { font-size: 12px; height: 32px; overflow: hidden; margin: 0; }
        .price { color: #ff4081; font-weight: bold; font-size: 16px; margin: 5px 0 0; }

        .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); display: flex; justify-content: center; align-items: center; z-index: 1000; }
        .modal-card { background: white; width: 90%; max-width: 800px; display: flex; border-radius: 12px; overflow: hidden; position: relative; }
        .modal-card img { width: 50%; object-fit: cover; }
        .details { padding: 30px; display: flex; flex-direction: column; justify-content: center; }
        .close { position: absolute; top: 10px; right: 15px; font-size: 30px; border: none; background: none; cursor: pointer; }
        .price-tag { margin: 20px 0; }
        .price-tag .cny { font-size: 28px; color: #ff4081; font-weight: bold; }
        .price-tag .jpy { margin-left: 10px; color: #999; }
        .buy-btn { background: #ff4081; color: white; padding: 15px; border: none; border-radius: 8px; font-size: 18px; cursor: pointer; }

        .pagination { padding: 20px; text-align: center; background: white; border-top: 1px solid #eee; }
        .pagination button { padding: 8px 20px; margin: 0 15px; cursor: pointer; }

        @media (max-width: 600px) {
          .modal-card { flex-direction: column; width: 95%; height: auto; }
          .modal-card img { width: 100%; height: 250px; }
        }
      `}</style>
    </div>
  );
}