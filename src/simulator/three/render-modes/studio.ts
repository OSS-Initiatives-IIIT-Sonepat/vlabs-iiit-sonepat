/** This render mode is not part of VLabs. */
export class StudioPipeline {
  [key: string]: any;
  constructor(..._args: unknown[]) {
    throw new Error("Studio rendering is not available in VLabs");
  }
}

export async function createStudioPipeline(...args: unknown[]): Promise<StudioPipeline> {
  return new StudioPipeline(...args);
}
