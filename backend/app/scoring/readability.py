from __future__ import annotations

import re

from app.schemas import ReadabilityAssessment


TECHNICAL_TERMS = {
    "algorithm",
    "bootstrap",
    "calibration",
    "classifier",
    "confidence interval",
    "convergence",
    "false negative",
    "false positive",
    "feature extraction",
    "latent",
    "minutiae",
    "neural",
    "preprocessing",
    "probability",
    "segmentation",
    "sensitivity",
    "specificity",
    "threshold",
    "trajectory cone",
    "validation",
}

AMBIGUOUS_PHRASES = {
    "appears",
    "approximately",
    "consistent with",
    "likely",
    "may indicate",
    "obvious",
    "possibly",
    "reliable",
    "suggests",
    "very high confidence",
}

SIMPLIFICATIONS = {
    "bootstrap": "repeat-sample testing",
    "calibration": "whether confidence scores match real-world accuracy",
    "classifier": "classification system",
    "confidence interval": "estimated range of uncertainty",
    "false negative": "missed match or missed condition",
    "false positive": "incorrect match or incorrect condition",
    "feature extraction": "identifying measurable evidence details",
    "latent": "partial or hidden",
    "minutiae": "small fingerprint ridge details",
    "neural": "machine-learning",
    "preprocessing": "image preparation",
    "segmentation": "separating relevant image regions",
    "threshold": "decision cutoff",
    "trajectory cone": "range of possible projectile paths",
    "validation": "testing against known outcomes",
}


def sentence_split(text: str) -> list[str]:
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s.strip()]
    return sentences or [text.strip()] if text.strip() else []


def words(text: str) -> list[str]:
    return re.findall(r"[A-Za-z][A-Za-z'-]*", text)


def syllable_count(word: str) -> int:
    word = word.lower().strip("'")
    if not word:
        return 0
    groups = re.findall(r"[aeiouy]+", word)
    count = len(groups)
    if word.endswith("e") and count > 1:
        count -= 1
    return max(count, 1)


def flesch_reading_ease(text: str) -> float:
    all_words = words(text)
    sentences = sentence_split(text)
    if not all_words or not sentences:
        return 0
    syllables = sum(syllable_count(word) for word in all_words)
    return round(206.835 - 1.015 * (len(all_words) / len(sentences)) - 84.6 * (syllables / len(all_words)), 1)


def simplify_text(text: str) -> str:
    simplified = text
    for term, replacement in SIMPLIFICATIONS.items():
        simplified = re.sub(re.escape(term), replacement, simplified, flags=re.IGNORECASE)
    simplified = re.sub(r"\butili[sz]e[sd]?\b", "use", simplified, flags=re.IGNORECASE)
    simplified = re.sub(r"\bdeterminative\b", "most important", simplified, flags=re.IGNORECASE)
    simplified = re.sub(r"\bmethodology\b", "method", simplified, flags=re.IGNORECASE)
    return simplified


def assess_readability(text: str) -> ReadabilityAssessment:
    sentences = sentence_split(text)
    all_words = words(text)
    lower = text.lower()
    difficult_terms = sorted(term for term in TECHNICAL_TERMS if term in lower)
    ambiguous = sorted(phrase for phrase in AMBIGUOUS_PHRASES if phrase in lower)
    terminology_density = len(difficult_terms) / max(len(all_words), 1) * 100
    average_sentence_length = len(all_words) / max(len(sentences), 1)
    flesch = flesch_reading_ease(text)

    score = 10.0
    if average_sentence_length > 28:
        score -= 1.6
    elif average_sentence_length > 22:
        score -= 0.9
    if terminology_density > 4:
        score -= 1.6
    elif terminology_density > 2:
        score -= 0.8
    if flesch < 35:
        score -= 2.0
    elif flesch < 50:
        score -= 1.1
    if len(ambiguous) >= 4:
        score -= 1.0
    elif ambiguous:
        score -= 0.4

    problematic_sections = [
        sentence
        for sentence in sentences
        if len(words(sentence)) > 30
        or any(term in sentence.lower() for term in difficult_terms[:6])
        or any(phrase in sentence.lower() for phrase in ambiguous)
    ][:5]

    return ReadabilityAssessment(
        score=round(max(0, min(10, score)), 1),
        fleschReadingEase=flesch,
        sentenceCount=len(sentences),
        averageSentenceLength=round(average_sentence_length, 1),
        terminologyDensity=round(terminology_density, 2),
        difficultTerms=difficult_terms,
        ambiguousPhrases=ambiguous,
        simplifiedExplanation=simplify_text(text),
        problematicSections=problematic_sections,
    )
