import type { Meta, StoryObj } from "@storybook/react";

import { View } from "@tracer/components";
import { PackageManagerCommandBlock } from "@tracer/components/code";

const meta: Meta<typeof PackageManagerCommandBlock> = {
  title: "Design System/Code/Package Manager Command Block",
  tags: ["legacy", "unreviewed"],
  component: PackageManagerCommandBlock,
  parameters: {
    layout: "centered",
  },
  args: {
    language: "TypeScript",
    packages: ["tracer-otel"],
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const TypeScript: Story = {
  args: {
    language: "Python",
    packages: ["tracer-otel"],
  },
  render: (args) => {
    const language = args.language ?? "TypeScript";
    const packages = args.packages ?? ["tracer-otel"];
    return (
      <View width="900px" padding="size-200">
        <PackageManagerCommandBlock
          language={language}
          packages={packages}
          className={args.className}
        />
      </View>
    );
  },
};

export const Python: Story = {
  args: {
    language: "Python",
    packages: ["tracer-otel"],
  },
  render: (args) => {
    const language = args.language ?? "Python";
    const packages = args.packages ?? ["tracer-otel"];
    return (
      <View width="900px" padding="size-200">
        <PackageManagerCommandBlock
          language={language}
          packages={packages}
          className={args.className}
        />
      </View>
    );
  },
};

/** The Overview card picture. See `stories/_meta/thumbnail.ts`. */
export const Thumbnail: Story = {
  tags: ["!dev", "!autodocs"],
  args: {
    language: "Python",
    packages: ["tracer-otel"],
  },
  render: (args) => (
    <View width="100%">
      <PackageManagerCommandBlock
        language={args.language ?? "Python"}
        packages={args.packages ?? ["tracer-otel"]}
      />
    </View>
  ),
};
