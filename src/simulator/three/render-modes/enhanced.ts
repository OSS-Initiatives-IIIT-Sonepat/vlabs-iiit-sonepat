/** This render mode is not part of VLabs. */
export class EnhancedPipeline {
  [key: string]: any;
  constructor(..._args: unknown[]) {
    throw new Error("Enhanced rendering is not available in VLabs");
  }
}

export async function createEnhancedPipeline(...args: unknown[]): Promise<EnhancedPipeline> {
  return new EnhancedPipeline(...args);
}
