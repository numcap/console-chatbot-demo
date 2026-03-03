import json


def adf_to_markdown(node):
    if not node:
        return ""

    node_type = node.get("type")
    content = node.get("content", [])

    # Base Case: It's just text
    if node_type == "text":
        return node.get("text", "")

    # Recursive Case: Process all children and join them
    text_results = [adf_to_markdown(child) for child in content]
    inner_text = "".join(text_results)

    # Formatting based on node type
    if node_type == "heading":
        level = node.get("attrs", {}).get("level", 1)
        return f"\n{'#' * level} {inner_text}\n"

    elif node_type == "paragraph":
        return f"\n{inner_text}\n"

    elif node_type == "bulletList":
        return f"\n{inner_text}"

    elif node_type == "listItem":
        return f"* {inner_text}"

    elif node_type == "orderedList":
        return (
            f"\n{inner_text}"  # Simplification: Treat as bullets or add numbering logic
        )

    elif node_type == "doc":
        return inner_text

    return inner_text


def manual_chunker(page_content, page_title, max_chars=800, overlap=100):
    chunks = []

    # 1. First, split by Markdown Headers (##)
    sections = page_content.split("\n## ")

    for section in sections:
        # Re-add the header syntax if it was stripped by the split
        clean_section = section if section.startswith("#") else "## " + section

        # 2. Extract the current section name (first line)
        lines = clean_section.strip().split("\n")
        current_section_title = lines[0].replace("#", "").strip()

        # 3. If section is small enough, keep it as one chunk
        if len(clean_section) <= max_chars:
            context_injected_text = f"SOURCE: {page_title} | SECTION: {current_section_title}\n{clean_section}"
            chunks.append(context_injected_text)
        else:
            # 4. If section is too large, split by characters with overlap
            start = 0
            while start < len(clean_section):
                end = start + max_chars
                chunk_text = clean_section[start:end]

                context_injected_text = f"SOURCE: {page_title} | SECTION: {current_section_title} (Part {start//max_chars + 1})\n{chunk_text}"
                chunks.append(context_injected_text)

                # Move the pointer forward, but subtract the overlap
                start += max_chars - overlap

    return chunks
