import { describe, expect, it } from 'vitest';
import { PACKAGE_PRESETS } from '../data/packagePresets';
import { executeJavaProject } from './javaInterpreter';
import {
  normalizeJavaFileName,
  savePackageProjectToChosenFolder,
  suggestJavaFileName,
  type DirHandle,
} from '../utils/fileSystemVault';

describe('Java Packages & Access Modifiers Learning Environment', () => {
  it('runs all 4 built-in PackagePresets cleanly with expected outputs', () => {
    for (const preset of PACKAGE_PRESETS) {
      const res = executeJavaProject(preset.files, {
        mode: 'fast',
        entryFilePath: preset.entryFilePath,
      });
      expect(res.errors, `Preset ${preset.id} failed: ${JSON.stringify(res.errors)}`).toEqual([]);
      expect(res.success).toBe(true);
      expect(res.consoleOutput.trim().length).toBeGreaterThan(0);
    }

    const basics = executeJavaProject(PACKAGE_PRESETS[0].files, {
      mode: 'fast',
      entryFilePath: PACKAGE_PRESETS[0].entryFilePath,
    });
    expect(basics.consoleOutput).toContain('12 + 8 = 20');
    expect(basics.consoleOutput).toContain('9^2 = 81');

    const modifiers = executeJavaProject(PACKAGE_PRESETS[1].files, {
      mode: 'fast',
      entryFilePath: PACKAGE_PRESETS[1].entryFilePath,
    });
    expect(modifiers.consoleOutput).toContain('Same-pkg branchCode (default): HYD-001');
    expect(modifiers.consoleOutput).toContain('Balance via subclass (protected): 5000');
    expect(modifiers.consoleOutput).toContain('PIN check 4321: true');

    const shop = executeJavaProject(PACKAGE_PRESETS[2].files, {
      mode: 'fast',
      entryFilePath: PACKAGE_PRESETS[2].entryFilePath,
    });
    expect(shop.consoleOutput).toContain('Total = Rs.3398');

    const collision = executeJavaProject(PACKAGE_PRESETS[3].files, {
      mode: 'fast',
      entryFilePath: PACKAGE_PRESETS[3].entryFilePath,
    });
    expect(collision.consoleOutput).toContain('[v1 PLAIN] Server booted');
    expect(collision.consoleOutput).toContain('"version": "v2"');
  });

  it('catches package declaration vs folder path mismatch', () => {
    const res = executeJavaProject(
      [
        {
          path: 'math/Helper.java',
          code: `package wrongpkg;\npublic class Helper { public static int one() { return 1; } }`,
        },
        {
          path: 'app/Main.java',
          code: `package app;\npublic class Main { public static void main(String[] args) { System.out.println(1); } }`,
        },
      ],
      { mode: 'fast', entryFilePath: 'app/Main.java' }
    );
    expect(res.success).toBe(false);
    expect(res.errors[0].file).toBe('math/Helper.java');
    expect(res.errors[0].message).toContain('Package declaration mismatch');
  });

  it('enforces missing import errors between packages', () => {
    const res = executeJavaProject(
      [
        {
          path: 'pkgA/SecretBox.java',
          code: `package pkgA;\npublic class SecretBox { public int val = 99; }`,
        },
        {
          path: 'pkgB/Main.java',
          code: `package pkgB;\npublic class Main {\n  public static void main(String[] args) {\n    SecretBox b = new SecretBox();\n    System.out.println(b.val);\n  }\n}`,
        },
      ],
      { mode: 'fast', entryFilePath: 'pkgB/Main.java' }
    );
    expect(res.success).toBe(false);
    expect(res.errors[0].message).toContain('import pkgA.SecretBox;');
  });

  it('blocks default (package-private) field/method access across packages while allowing same package', () => {
    const basePkg = {
      path: 'core/Vault.java',
      code: `package core;\npublic class Vault {\n  String code = "XYZ";\n  protected String dept = "OPS";\n  private int pin = 777;\n}`,
    };

    const crossDefault = executeJavaProject(
      [
        basePkg,
        {
          path: 'ext/Reader.java',
          code: `package ext;\nimport core.Vault;\npublic class Reader {\n  public static void main(String[] args) {\n    Vault v = new Vault();\n    System.out.println(v.code);\n  }\n}`,
        },
      ],
      { mode: 'fast', entryFilePath: 'ext/Reader.java' }
    );
    expect(crossDefault.success).toBe(false);
    expect(crossDefault.errors[0].message).toContain('package-private (default)');

    const crossPrivate = executeJavaProject(
      [
        basePkg,
        {
          path: 'core/SneakySamePkg.java',
          code: `package core;\npublic class SneakySamePkg {\n  public static void main(String[] args) {\n    Vault v = new Vault();\n    System.out.println(v.pin);\n  }\n}`,
        },
      ],
      { mode: 'fast', entryFilePath: 'core/SneakySamePkg.java' }
    );
    expect(crossPrivate.success).toBe(false);
    expect(crossPrivate.errors[0].message).toContain('private access');

    const crossProtectedUnrelated = executeJavaProject(
      [
        basePkg,
        {
          path: 'ext/Stranger.java',
          code: `package ext;\nimport core.Vault;\npublic class Stranger {\n  public static void main(String[] args) {\n    Vault v = new Vault();\n    System.out.println(v.dept);\n  }\n}`,
        },
      ],
      { mode: 'fast', entryFilePath: 'ext/Stranger.java' }
    );
    expect(crossProtectedUnrelated.success).toBe(false);
    expect(crossProtectedUnrelated.errors[0].message).toContain('protected access');
  });

  it('blocks non-public class access outside its own package', () => {
    const res = executeJavaProject(
      [
        {
          path: 'internal/Helper.java',
          code: `package internal;\nclass Helper { public int x = 5; }`,
        },
        {
          path: 'app/Main.java',
          code: `package app;\nimport internal.Helper;\npublic class Main {\n  public static void main(String[] args) {\n    Helper h = new Helper();\n    System.out.println(h.x);\n  }\n}`,
        },
      ],
      { mode: 'fast', entryFilePath: 'app/Main.java' }
    );
    expect(res.success).toBe(false);
    expect(res.errors[0].message).toContain('package-private');
  });

  it('saves nested package folders cleanly into the shared Own Code folder handle', async () => {
    const writtenFiles = new Map<string, string>();
    const makeDirHandle = (prefix: string): DirHandle =>
      ({
        name: prefix || 'OwnCodeFolder',
        queryPermission: async () => 'granted',
        requestPermission: async () => 'granted',
        getDirectoryHandle: async (sub: string) => makeDirHandle(prefix ? `${prefix}/${sub}` : sub),
        getFileHandle: async (fname: string) => ({
          createWritable: async () => {
            let buf = '';
            return {
              write: async (data: string) => {
                buf += data;
              },
              close: async () => {
                writtenFiles.set(prefix ? `${prefix}/${fname}` : fname, buf);
              },
            };
          },
        }),
      }) as unknown as DirHandle;

    const rootDir = makeDirHandle('');
    const result = await savePackageProjectToChosenFolder(rootDir, PACKAGE_PRESETS[2].files);

    expect(result.ok).toBe(true);
    expect(result.mode).toBe('folder');
    expect(result.savedCount).toBe(3);
    expect(writtenFiles.has('com/shop/models/Product.java')).toBe(true);
    expect(writtenFiles.has('com/shop/services/CartService.java')).toBe(true);
    expect(writtenFiles.has('com/shop/Main.java')).toBe(true);
  });

  it('supports cross-package interfaces (default/static methods, @Override, nested types, anonymous classes) and per-class initializers', () => {
    const files = [
      {
        path: 'com/acme/contracts/Formatter.java',
        code: `package com.acme.contracts;

public interface Formatter {
  String PREFIX = "[Acme] ";

  String format(String input);

  default String shout(String input) {
    return PREFIX + format(input).toUpperCase();
  }

  static String version() {
    return "v1";
  }

  class Meta {
    public static String tag() { return "meta"; }
  }
}
`,
      },
      {
        path: 'com/acme/impl/Helper.java',
        code: `package com.acme.impl;

class Helper {
  static String clean(String s) {
    return s.trim();
  }
}
`,
      },
      {
        path: 'com/acme/impl/FancyFormatter.java',
        code: `package com.acme.impl;
import com.acme.contracts.Formatter;

public class FancyFormatter implements Formatter {
  private static String staticTag = Helper.clean("  static-ok  ");
  private String instanceTag = Helper.clean("  inst-ok  ");

  @Override
  public String format(String input) {
    return Helper.clean(input) + ":" + staticTag + ":" + instanceTag;
  }
}
`,
      },
      {
        path: 'com/acme/app/Main.java',
        code: `package com.acme.app;
import com.acme.contracts.Formatter;
import com.acme.impl.FancyFormatter;

public class Main {
  public static void main(String[] args) {
    Formatter f = new FancyFormatter();
    Formatter anon = new Formatter() {
      @Override
      public String format(String input) {
        return "anon-" + input;
      }
    };
    System.out.println(Formatter.version());
    System.out.println(Formatter.Meta.tag());
    System.out.println(f.shout(" hi "));
    System.out.println(anon.shout("yo"));
  }
}
`,
      },
    ];

    const res = executeJavaProject(files, { mode: 'fast', entryFilePath: 'com/acme/app/Main.java' });
    expect(res.errors).toEqual([]);
    expect(res.success).toBe(true);
    expect(res.consoleOutput.trim().split(/\r?\n/)).toEqual([
      'v1',
      'meta',
      '[Acme] HI:STATIC-OK:INST-OK',
      '[Acme] ANON-YO',
    ]);
  });

  it('instantiates user-defined LinkedList + Node classes across packages instead of java.util.LinkedList', () => {
    const files = [
      {
        path: 'ds/Node.java',
        code: `package ds;
public class Node {
  public int value;
  public Node next;
  public Node(int value) { this.value = value; }
}
`,
      },
      {
        path: 'ds/LinkedList.java',
        code: `package ds;
public class LinkedList {
  public Node head;
  public void pushFront(int v) {
    Node n = new Node(v);
    n.next = head;
    head = n;
  }
}
`,
      },
      {
        path: 'app/Main.java',
        code: `package app;
import ds.LinkedList;

public class Main {
  public static void main(String[] args) {
    LinkedList list = new LinkedList();
    list.pushFront(20);
    list.pushFront(10);
    System.out.println(list.head.value + "->" + list.head.next.value);
  }
}
`,
      },
    ];

    const res = executeJavaProject(files, { mode: 'visual', entryFilePath: 'app/Main.java' });
    expect(res.errors).toEqual([]);
    expect(res.success).toBe(true);
    expect(res.consoleOutput.trim()).toBe('10->20');
    const last = res.steps[res.steps.length - 1];
    expect(last.dataStructures.linkedLists.length).toBeGreaterThan(0);
    expect(last.dataStructures.linkedLists[0].nodes.map((n) => n.val)).toEqual(['10', '20']);
  });

  it('automatically derives Java filename from public/main/first class name while supporting custom edits', () => {
    expect(
      suggestJavaFileName('// class CommentedOut {}\nclass Helper {}\npublic class BinarySearch { public static void main(String[] a) {} }')
    ).toBe('BinarySearch.java');
    expect(
      suggestJavaFileName('class Node { int x; }\nclass BS { public static void main(String[] a) {} }')
    ).toBe('BS.java');
    expect(suggestJavaFileName('interface GraphOps { void bfs(); }')).toBe('GraphOps.java');
    expect(normalizeJavaFileName('CustomName', 'BS.java')).toBe('CustomName.java');
  });
});
