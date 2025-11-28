export interface FaceMatch {
  userId: string
  similarity: number
  isMatch: boolean
}

/**
 * Calculate cosine similarity between two vectors
 * Used for comparing face embeddings
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error("Vectors must have the same length")
  }

  let dotProduct = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i]
    normA += vecA[i] * vecA[i]
    normB += vecB[i] * vecB[i]
  }

  normA = Math.sqrt(normA)
  normB = Math.sqrt(normB)

  if (normA === 0 || normB === 0) return 0
  return dotProduct / (normA * normB)
}

/**
 * Euclidean distance between two vectors
 * Alternative to cosine similarity
 */
export function euclideanDistance(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error("Vectors must have the same length")
  }

  let sum = 0
  for (let i = 0; i < vecA.length; i++) {
    const diff = vecA[i] - vecB[i]
    sum += diff * diff
  }

  return Math.sqrt(sum)
}

/**
 * Normalize embedding vector to unit length
 * Improves face recognition accuracy
 */
export function normalizeEmbedding(embedding: number[]): number[] {
  let norm = 0
  for (let i = 0; i < embedding.length; i++) {
    norm += embedding[i] * embedding[i]
  }

  norm = Math.sqrt(norm)
  if (norm === 0) return embedding

  return embedding.map((val) => val / norm)
}

/**
 * Compare face embeddings and return similarity score
 * Threshold typically 0.6-0.7 for good results
 */
export function compareFaceEmbeddings(embeddingA: number[], embeddingB: number[], threshold = 0.6): FaceMatch {
  const similarity = cosineSimilarity(embeddingA, embeddingB)
  return {
    userId: "",
    similarity,
    isMatch: similarity >= threshold,
  }
}

/**
 * Find best matching face from a list of embeddings
 */
export function findBestMatch(
  targetEmbedding: number[],
  candidates: Array<{ userId: string; embedding: number[] }>,
  threshold = 0.6,
): FaceMatch | null {
  let bestMatch: FaceMatch | null = null

  for (const candidate of candidates) {
    const similarity = cosineSimilarity(targetEmbedding, candidate.embedding)

    if (similarity >= threshold) {
      if (!bestMatch || similarity > bestMatch.similarity) {
        bestMatch = {
          userId: candidate.userId,
          similarity,
          isMatch: true,
        }
      }
    }
  }

  return bestMatch
}

/**
 * Batch compare embeddings for multiple users
 */
export function batchCompareFaceEmbeddings(
  targetEmbedding: number[],
  candidates: Array<{ userId: string; embedding: number[] }>,
  threshold = 0.6,
): FaceMatch[] {
  return candidates
    .map((candidate) => ({
      userId: candidate.userId,
      similarity: cosineSimilarity(targetEmbedding, candidate.embedding),
      isMatch: false,
    }))
    .map((match) => ({
      ...match,
      isMatch: match.similarity >= threshold,
    }))
    .sort((a, b) => b.similarity - a.similarity)
}
