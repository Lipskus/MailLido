import nh3


def clean(value):
    return nh3.clean(
        value,
        tags={
            "p",
            "br",
            "strong",
            "em",
            "u",
            "s",
            "ul",
            "ol",
            "li",
            "blockquote",
            "h2",
            "h3",
            "a",
            "code",
            "pre",
        },
        attributes={"a": {"href", "title"}},
        url_schemes={"https", "http", "mailto"},
        url_relative="deny",
    )
