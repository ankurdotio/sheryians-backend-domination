import express from 'express';
const app = express();
const port = 3000;

app.get('/', (req, res) => {
    if (req.query.debug === '1') {
        console.log(req.url);
    }
    res.send('Hello');
});

app.listen(port);
