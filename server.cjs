const express = require('express');
const axios = require('axios');
const cors = require('cors');
const https = require('https');

const app = express();
app.use(cors());
app.use(express.json());

const agent = new https.Agent({ rejectUnauthorized: false });
const PORT = 8080;

const COMMON_HEADERS = {
    'Accept': 'application/json, text/plain, */*',
    'Content-Type': 'application/json',
    'Authorization': 'bearereyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJodHRwczpcL1wvZG9tYWluaGtqcGFwaS56enFzcy5jb21cL0hvbWVcL2xvZ2luIiwiaWF0IjoxNzYzNTM0OTI5LCJleHAiOjE3OTk4MjI5MjksIm5iZiI6MTc2MzUzNDkyOSwianRpIjoiQVdQcUNHaUhBV0E5THhzSCIsInN1YiI6MTcsInBydiI6IjIzYmQ1Yzg5NDlmNjAwYWRiMzllNzAxYzQwMDg3MmRiN2E1OTc2ZjcifQ.3j2vHiVmPEntls8uv9camQ1BMBOLWy3TCJv6d9eNcI0',
    'token': 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJodHRwczpcL1wvZG9tYWluaGtqcGFwaS56enFzcy5jb21cL0hvbWVcL2xvZ2luIiwiaWF0IjoxNzYzNTM0OTI5LCJleHAiOjE3OTk4MjI5MjksIm5iZiI6MTc2MzUzNDkyOSwianRpIjoiQVdQcUNHaUhBV0E5THhzSCIsInN1YiI6MTcsInBydiI6IjIzYmQ1Yzg5NDlmNjAwYWRiMzllNzAxYzQwMDg3MmRiN2E1OTc2ZjcifQ.3j2vHiVmPEntls8uv9camQ1BMBOLWy3TCJv6d9eNcI0',
    'Origin': 'https://maidou.co',
    'Referer': 'https://maidou.co/',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36',
    'webHost': 'maidou.zzqss.shop',
    'webdomain': 'maidou.co'
};

app.get('/api/search', async (req, res) => {
    const { keyword = '', page = 1 } = req.query;
    try {
        const isJapanese = /[\u3040-\u30ff]/.test(keyword);
        const response = await axios({
            method: 'post',
            url: 'https://domainhkjpapi.zzqss.com/Home/mercari_goods_search',
            httpsAgent: agent,
            headers: COMMON_HEADERS,
            data: { "isCache": true, "keyword": keyword, "language": isJapanese ? 'jp' : 'zh', "page": String(page), "order": "desc", "sort": "score" }
        });

        const huilv = parseFloat(response.data?.huilv || 0.0455);
        const rawItems = response.data?.data?.goods || [];
        // 关键点：获取总结果数，如果没有则默认为1200（约10页）
        const total = response.data?.data?.total || 1200;

        const items = rawItems.map(item => ({
            id: item.id,
            title: item.name,
            priceJpy: parseInt(item.price),
            priceCny: (parseInt(item.price) * huilv).toFixed(2),
            imageUrl: item.image || `https://static.mercdn.net/item/detail/orig/photos/${item.id}_1.jpg`,
            isSold: item.status === 'sale_out'
        }));

        // 返回带统计信息的对象
        res.json({ items, total, limit: 120 });
    } catch (error) {
        res.status(500).json({ items: [], total: 0 });
    }
});

app.listen(PORT, '0.0.0.0', () => console.log(`后端已启动: ${PORT}`));