from __future__ import annotations

from app.schemas import ForensicCaseInput


MOCK_CASES: list[ForensicCaseInput] = [
    ForensicCaseInput(
        id="fp-2026-001",
        title="Latent Fingerprint Similarity Report",
        forensicType="Fingerprint Matching",
        sourceModel="RidgeNet-XAI v2.1",
        confidenceScore=0.87,
        conclusion=(
            "The latent print is reported as highly similar to the reference print, "
            "with ridge-flow and minutiae alignment supporting an inclusion opinion."
        ),
        explanationText=(
            "The model compared ridge endings, bifurcations, ridge-flow continuity, and local pore "
            "structure across twelve annotated regions. The strongest evidence came from regions R3, "
            "R5, and R8 where minutiae orientation stayed within the published tolerance threshold. "
            "The report cites a validation study using 18,000 latent-reference comparisons and gives a "
            "false positive rate of 0.8 percent under comparable image quality. The analyst can reproduce "
            "the run using model version 2.1, preprocessing profile latent-low-contrast, and the attached "
            "region masks. Limitations include partial smearing around R10 and reduced confidence where "
            "ridge clarity falls below the laboratory control threshold."
        ),
        evidenceReferences=["R3 ridge map", "R5 minutiae overlay", "R8 orientation plot", "Lab SOP FP-14"],
        statisticalClaims=["0.8% false positive rate", "18,000 validation comparisons", "87% calibrated confidence"],
        metadata={
            "image_quality": "medium",
            "lab_standard": "SOP FP-14",
            "model_version": "2.1",
            "review_status": "technical reviewer completed",
        },
    ),
    ForensicCaseInput(
        id="bs-2026-014",
        title="Bloodstain Pattern Directionality Explanation",
        forensicType="Bloodstain Pattern Analysis",
        sourceModel="SpatterTrace Assist 1.4",
        confidenceScore=0.72,
        conclusion=(
            "The system classifies the pattern as consistent with a medium-velocity impact event "
            "from the southeast quadrant."
        ),
        explanationText=(
            "The conclusion is based on ellipse geometry, stain elongation, and convergence estimates "
            "from the photographed wall grid. The model found the likely area of origin by fitting stain "
            "major-axis vectors, but the report does not provide a complete sensitivity analysis for camera "
            "angle correction. It notes that peer-reviewed literature supports trigonometric directionality "
            "estimation, although this exact neural segmentation model has only internal validation. The "
            "confidence score reflects moderate agreement across bootstrap samples. Known error rates for "
            "low-resolution photographs are not disclosed."
        ),
        evidenceReferences=["Wall grid photo A", "Vector convergence diagram", "Scene scale marker"],
        statisticalClaims=["72% confidence", "bootstrap agreement described as moderate"],
        metadata={
            "image_quality": "low-medium",
            "camera_angle": "oblique",
            "model_version": "1.4",
            "validation": "internal only",
        },
    ),
    ForensicCaseInput(
        id="ba-2026-022",
        title="Ballistic Trajectory Reconstruction Summary",
        forensicType="Ballistics",
        sourceModel="TrajectoryLab ML 3.0",
        confidenceScore=0.91,
        conclusion=(
            "The trajectory estimate places the origin window within a 12-degree horizontal arc "
            "from the northwest position."
        ),
        explanationText=(
            "The system combined impact angle measurements, projectile deformation notes, and scene "
            "geometry to estimate a likely trajectory cone. It provides the formula used for angle "
            "reconstruction and lists the input measurements. The report states that the method is "
            "testable through controlled trajectory reconstruction and cites two published validation "
            "studies. It reports median angular error of 3.1 degrees and a 95 percent interval of plus "
            "or minus 6.4 degrees. Reproducibility is supported by a versioned scene file, measurement "
            "log, and threshold settings. The explanation does not discuss how unusual ricochet surfaces "
            "were handled."
        ),
        evidenceReferences=["Impact angle table", "3D scene file", "Projectile deformation notes"],
        statisticalClaims=["median angular error 3.1 degrees", "95% interval +/- 6.4 degrees", "91% confidence"],
        metadata={
            "scene_scan": "laser scan",
            "model_version": "3.0",
            "standards": ["trajectory reconstruction protocol", "measurement log required"],
        },
    ),
    ForensicCaseInput(
        id="wc-2026-008",
        title="Wound Pattern Classification Report",
        forensicType="Wound Classification",
        sourceModel="LesionClass-Forensic Beta",
        confidenceScore=0.96,
        conclusion=(
            "The wound is classified as sharp-force trauma with very high confidence."
        ),
        explanationText=(
            "The model identifies a sharp-force wound because the contour appears narrow and elongated. "
            "The output says the result is obvious and reliable. It does not list training population, "
            "validation size, image acquisition controls, false positive rate, false negative rate, "
            "inter-rater comparison, or peer-reviewed support. The explanation does not identify which "
            "specific image regions were determinative and does not describe uncertainty or alternate "
            "classifications."
        ),
        evidenceReferences=["Autopsy image crop"],
        statisticalClaims=["96% confidence"],
        metadata={
            "model_stage": "beta",
            "review_status": "unreviewed",
            "image_quality": "unknown",
        },
    ),
]
