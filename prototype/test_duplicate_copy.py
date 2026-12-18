"""Regression tests for the prose duplicate classifier."""
import unittest
from pathlib import Path
from verify_duplicate_copy import Parser, classify, sentence_parts, text_key
class DuplicateCopyTests(unittest.TestCase):
    def node(self, html):
        parser = Parser(); parser.feed(html)
        return next(node for node in parser.root.walk() if node.tag == "p")
    def test_cjk_sentences_without_spaces(self):
        self.assertEqual(sentence_parts("句子一。句子二！句子三？"), ["句子一。", "句子二！", "句子三？"])
    def test_russian_reference_abbreviation(self):
        self.assertEqual(sentence_parts("Подробнее см. Содержимое провайдера правил."), ["Подробнее см. Содержимое провайдера правил."])
    def test_code_only_paragraph_is_field_metadata(self):
        node = self.node("<p><code>proxy-server-nameserver</code></p>")
        self.assertEqual(classify(node, node.text()), "api_field_label")
    def test_boolean_values_are_metadata_not_prose(self):
        node = self.node("<p>Allowed values: <code>true/false</code>. Default <code>false</code></p>")
        self.assertEqual(classify(node, node.text()), "field_value_metadata")
    def test_full_natural_sentence_is_not_exempt(self):
        value = "The complete host condition must remain present after rendering."
        node = self.node("<p>" + value + "</p>")
        self.assertEqual(classify(node, value), "substantive")
    def test_short_natural_sentences_are_not_exempt(self):
        for value in ("整个命中文本。", "The script is required.", "Скрипт обязателен."):
            node = self.node("<p>" + value + "</p>")
            self.assertEqual(classify(node, value), "substantive")
    def test_case_and_spacing_normalize_without_splitting_terms(self):
        self.assertEqual(text_key("  DNS over TLS is enabled. "), "dns over tls is enabled")
        self.assertNotEqual(text_key("proxy-server"), text_key("proxy server"))
    def test_rewrite_whole_match_prefix_is_literal(self):
        root = Path(__file__).resolve().parents[1]
        for suffix in ("", ".en", ".ru"):
            source = (root / ("docs/config/mitm/rewrite" + suffix + ".md")).read_text(encoding="utf-8")
            section = source.split("{#ref-amp}", 1)[1].split("{#ref-0}", 1)[0]
            paragraph = section.split("```", 2)[2].split("##", 1)[0].strip()
            self.assertIn("`$&`", paragraph)
if __name__ == "__main__": unittest.main()
