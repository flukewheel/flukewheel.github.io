# Pizza thumbnail fallback

Cards use a site's stored preview image first. The catalogue approval flow tries to fetch and store a link preview when no thumbnail path is supplied. Older sites may also have a bundled site screenshot. Only when those sources are absent, or the chosen image fails to load, does the card show a pizza photo. This order also applies to newly approved sites.

The twenty pizza files in `apps/web/public/pizza-fallback` are local crops of [http.pizza](https://http.pizza/) images. The crop removes the HTTP status code and border. The card assigns one photo from a hash of the website ID, which gives varied, stable results without extra network requests or changing photos on rerender.

Each fallback photo carries the text “no thumbnail, so pizza :')” in Arial Bold. Its text colour is tied to the selected photo; the twenty colours are distinct and fully saturated, with a dark outline for legibility over food photography. Ten photos place the label at the top left and ten at the bottom right. On image-overlay cards, content moves up to keep the bottom-right label clear of the card action. The label is shown only for pizza fallback photos.

| Local files | Source codes |
| --- | --- |
| 01–05 | [200](https://http.pizza/200.jpg), [201](https://http.pizza/201.jpg), [203](https://http.pizza/203.jpg), [207](https://http.pizza/207.jpg), [208](https://http.pizza/208.jpg) |
| 06–10 | [226](https://http.pizza/226.jpg), [300](https://http.pizza/300.jpg), [303](https://http.pizza/303.jpg), [304](https://http.pizza/304.jpg), [307](https://http.pizza/307.jpg) |
| 11–15 | [308](https://http.pizza/308.jpg), [400](https://http.pizza/400.jpg), [405](https://http.pizza/405.jpg), [409](https://http.pizza/409.jpg), [411](https://http.pizza/411.jpg) |
| 16–20 | [414](https://http.pizza/414.jpg), [416](https://http.pizza/416.jpg), [417](https://http.pizza/417.jpg), [421](https://http.pizza/421.jpg), [451](https://http.pizza/451.jpg) |
