from reader_utils import chunk_text


def test_chunk_text_default():
    assert chunk_text("a b c") == ["a", "b", "c"]


def test_chunk_text_size_two():
    assert chunk_text("a b c d e", chunk_size=2) == ["a b", "c d", "e"]
