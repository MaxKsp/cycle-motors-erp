package com.cyclemotors.erp.interfaces.rest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import java.io.InputStream;
import java.io.UnsupportedEncodingException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/noticias")
public class NoticiasController {

    // Foco em meio automotivo (motos/carros: lançamentos, mercado, tecnologia)
    // excluindo termos que costumam trazer manchetes de tragédias/policiais.
    private static final String QUERY =
            "(motos OR motocicletas OR motociclismo OR carros OR automóveis) " +
            "(lançamento OR lançamentos OR mercado OR indústria OR novidades OR tecnologia OR vendas OR review OR teste) " +
            "-acidente -acidentes -morte -morreu -morre -atropelou -atropelamento -roubo -roubou " +
            "-furto -furtou -assalto -polícia -policia -trânsito -prisão -preso -tragédia -crime";

    private static final String RSS = buildUrl();

    private static String buildUrl() {
        try {
            String q = URLEncoder.encode(QUERY, StandardCharsets.UTF_8.name());
            return "https://news.google.com/rss/search?q=" + q + "&hl=pt-BR&gl=BR&ceid=BR:pt-419";
        } catch (UnsupportedEncodingException e) {
            return "https://news.google.com/rss/search?q=motos+mercado&hl=pt-BR&gl=BR&ceid=BR:pt-419";
        }
    }

    @GetMapping
    public ResponseEntity<List<Map<String, String>>> listar() {
        try {
            URL url = new URL(RSS);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestProperty("User-Agent", "Mozilla/5.0");
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(8000);

            try (InputStream is = conn.getInputStream()) {
                DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
                factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", false);
                DocumentBuilder builder = factory.newDocumentBuilder();
                Document doc = builder.parse(is);

                NodeList items = doc.getElementsByTagName("item");
                List<Map<String, String>> noticias = new ArrayList<>();

                for (int i = 0; i < Math.min(items.getLength(), 8); i++) {
                    Element item = (Element) items.item(i);
                    var n = new LinkedHashMap<String, String>();
                    n.put("title",   limpar(getText(item, "title")));
                    n.put("link",    getLinkRss(item));
                    n.put("pubDate", getText(item, "pubDate"));
                    n.put("source",  getText(item, "source"));
                    if (!n.get("title").isBlank()) noticias.add(n);
                }
                return ResponseEntity.ok(noticias);
            }
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }

    private String getText(Element el, String tag) {
        NodeList list = el.getElementsByTagName(tag);
        if (list.getLength() == 0) return "";
        return list.item(0).getTextContent().trim();
    }

    /** <link> no RSS do Google News não é filho direto — está entre os siblings */
    private String getLinkRss(Element item) {
        var children = item.getChildNodes();
        for (int i = 0; i < children.getLength(); i++) {
            var node = children.item(i);
            if ("link".equals(node.getNodeName())) {
                return node.getTextContent().trim();
            }
        }
        return getText(item, "link");
    }

    /** Remove o sufixo "- Fonte" que o Google News adiciona */
    private String limpar(String title) {
        return title.replaceAll("\\s*-\\s*[^-]{1,40}$", "").trim();
    }
}
