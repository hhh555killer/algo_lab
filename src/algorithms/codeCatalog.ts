import type {
  AlgorithmId,
  CodeLanguage,
  CodeLineReference,
  CodeVariant,
} from './types';

type CodeGroupId =
  | 'bubble'
  | 'selection'
  | 'insertion'
  | 'quick'
  | 'merge'
  | 'heap'
  | 'linked-list'
  | 'stack'
  | 'queue'
  | 'bst'
  | 'avl'
  | 'graph';

interface ParsedVariant {
  readonly variant: CodeVariant;
  readonly markers: Readonly<Record<string, number>>;
}

function parseVariant(
  language: CodeLanguage,
  source: string,
): ParsedVariant {
  const markers: Record<string, number> = {};
  const lines = source
    .trimStart()
    .trimEnd()
    .split('\n')
    .map((rawLine, index) => {
      const marker = rawLine.match(/\s*(?:\/\/|#)\s*@([a-z0-9-]+)\s*$/i);
      if (marker) {
        markers[marker[1]] = index + 1;
        return rawLine.slice(0, marker.index).trimEnd();
      }
      return rawLine;
    });

  const label = language === 'javascript' ? 'JavaScript' : language === 'python' ? 'Python' : 'C++';
  const extension = language === 'javascript' ? 'js' : language === 'python' ? 'py' : 'cpp';

  return {
    variant: {
      language,
      label,
      source: lines.join('\n'),
      extension,
    },
    markers,
  };
}

const rawCode: Record<CodeGroupId, Record<CodeLanguage, string>> = {
  bubble: {
    javascript: `
function bubbleSort(a) {
  const n = a.length;                     // @init
  for (let end = n - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      if (a[j] > a[j + 1]) {              // @compare
        [a[j], a[j + 1]] = [a[j + 1], a[j]]; // @swap
        swapped = true;
      }
    }
    if (!swapped) break;                  // @early-exit
  }
  return a;                               // @complete
}`,
    python: `
def bubble_sort(a):
    n = len(a)                            # @init
    for end in range(n - 1, 0, -1):
        swapped = False
        for j in range(end):
            if a[j] > a[j + 1]:           # @compare
                a[j], a[j + 1] = a[j + 1], a[j] # @swap
                swapped = True
        if not swapped:                   # @early-exit
            break
    return a                              # @complete`,
    cpp: `
void bubbleSort(vector<int>& a) {
  int n = a.size();                       // @init
  for (int end = n - 1; end > 0; --end) {
    bool swapped = false;
    for (int j = 0; j < end; ++j) {
      if (a[j] > a[j + 1]) {              // @compare
        swap(a[j], a[j + 1]);             // @swap
        swapped = true;
      }
    }
    if (!swapped) break;                  // @early-exit
  }
}                                         // @complete`,
  },
  selection: {
    javascript: `
function selectionSort(a) {
  const n = a.length;                     // @init
  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;
    for (let j = i + 1; j < n; j++) {
      if (a[j] < a[minIndex]) {           // @compare
        minIndex = j;                     // @candidate
      }
    }
    if (minIndex !== i) {
      [a[i], a[minIndex]] = [a[minIndex], a[i]]; // @swap
    }
  }
  return a;                               // @complete
}`,
    python: `
def selection_sort(a):
    n = len(a)                            # @init
    for i in range(n - 1):
        min_index = i
        for j in range(i + 1, n):
            if a[j] < a[min_index]:       # @compare
                min_index = j             # @candidate
        if min_index != i:
            a[i], a[min_index] = a[min_index], a[i] # @swap
    return a                              # @complete`,
    cpp: `
void selectionSort(vector<int>& a) {
  int n = a.size();                       // @init
  for (int i = 0; i < n - 1; ++i) {
    int minIndex = i;
    for (int j = i + 1; j < n; ++j) {
      if (a[j] < a[minIndex]) {           // @compare
        minIndex = j;                     // @candidate
      }
    }
    if (minIndex != i) {
      swap(a[i], a[minIndex]);            // @swap
    }
  }
}                                         // @complete`,
  },
  insertion: {
    javascript: `
function insertionSort(a) {
  const n = a.length;                     // @init
  for (let i = 1; i < n; i++) {
    const key = a[i];                     // @pick
    let j = i - 1;
    while (j >= 0 && a[j] > key) {        // @compare
      a[j + 1] = a[j];                    // @shift
      j--;
    }
    a[j + 1] = key;                       // @place
  }
  return a;                               // @complete
}`,
    python: `
def insertion_sort(a):
    for i in range(1, len(a)):            # @init
        key = a[i]                        # @pick
        j = i - 1
        while j >= 0 and a[j] > key:      # @compare
            a[j + 1] = a[j]               # @shift
            j -= 1
        a[j + 1] = key                    # @place
    return a                              # @complete`,
    cpp: `
void insertionSort(vector<int>& a) {
  for (int i = 1; i < (int)a.size(); ++i) { // @init
    int key = a[i];                       // @pick
    int j = i - 1;
    while (j >= 0 && a[j] > key) {        // @compare
      a[j + 1] = a[j];                    // @shift
      --j;
    }
    a[j + 1] = key;                       // @place
  }
}                                         // @complete`,
  },
  quick: {
    javascript: `
function quickSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return;                   // @base
  const pivot = a[lo];                    // @pivot
  let left = lo + 1, right = hi;
  while (left <= right) {
    while (left <= hi && a[left] < pivot) left++; // @left-scan
    while (right > lo && a[right] > pivot) right--; // @right-scan
    if (left < right) {
      [a[left], a[right]] = [a[right], a[left]]; // @swap
      left++; right--;
    } else break;
  }
  [a[lo], a[right]] = [a[right], a[lo]];   // @place-pivot
  quickSort(a, lo, right - 1);             // @recurse
  quickSort(a, right + 1, hi);
}                                         // @complete`,
    python: `
def quick_sort(a, lo=0, hi=None):
    hi = len(a) - 1 if hi is None else hi # @init
    if lo >= hi: return                   # @base
    pivot = a[lo]                         # @pivot
    left, right = lo + 1, hi
    while left <= right:
        while left <= hi and a[left] < pivot: left += 1 # @left-scan
        while right > lo and a[right] > pivot: right -= 1 # @right-scan
        if left < right:
            a[left], a[right] = a[right], a[left] # @swap
            left, right = left + 1, right - 1
        else:
            break
    a[lo], a[right] = a[right], a[lo]      # @place-pivot
    quick_sort(a, lo, right - 1)           # @recurse
    quick_sort(a, right + 1, hi)           # @complete`,
    cpp: `
void quickSort(vector<int>& a, int lo, int hi) {
  if (lo >= hi) return;                   // @base
  int pivot = a[lo];                      // @pivot
  int left = lo + 1, right = hi;
  while (left <= right) {
    while (left <= hi && a[left] < pivot) ++left; // @left-scan
    while (right > lo && a[right] > pivot) --right; // @right-scan
    if (left < right) {
      swap(a[left], a[right]);             // @swap
      ++left; --right;
    } else break;
  }
  swap(a[lo], a[right]);                   // @place-pivot
  quickSort(a, lo, right - 1);             // @recurse
  quickSort(a, right + 1, hi);             // @complete
}`,
  },
  merge: {
    javascript: `
function mergeSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return;                   // @base
  const mid = Math.floor((lo + hi) / 2);  // @divide
  mergeSort(a, lo, mid);
  mergeSort(a, mid + 1, hi);
  const left = a.slice(lo, mid + 1);      // @copy
  const right = a.slice(mid + 1, hi + 1);
  let i = 0, j = 0, k = lo;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {            // @compare
      a[k++] = left[i++];                 // @take-left
    } else {
      a[k++] = right[j++];                // @take-right
    }
  }
  while (i < left.length) a[k++] = left[i++];
  while (j < right.length) a[k++] = right[j++]; // @write
}                                         // @complete`,
    python: `
def merge_sort(a, lo=0, hi=None):
    hi = len(a) - 1 if hi is None else hi # @init
    if lo >= hi: return                   # @base
    mid = (lo + hi) // 2                  # @divide
    merge_sort(a, lo, mid)
    merge_sort(a, mid + 1, hi)
    left, right = a[lo:mid + 1], a[mid + 1:hi + 1] # @copy
    i = j = 0
    for k in range(lo, hi + 1):
        if j >= len(right) or (i < len(left) and left[i] <= right[j]): # @compare
            a[k] = left[i]; i += 1        # @take-left
        else:
            a[k] = right[j]; j += 1       # @take-right
    return a                              # @complete`,
    cpp: `
void mergeSort(vector<int>& a, int lo, int hi) {
  if (lo >= hi) return;                   // @base
  int mid = lo + (hi - lo) / 2;           // @divide
  mergeSort(a, lo, mid);
  mergeSort(a, mid + 1, hi);
  vector<int> left(a.begin() + lo, a.begin() + mid + 1); // @copy
  vector<int> right(a.begin() + mid + 1, a.begin() + hi + 1);
  int i = 0, j = 0, k = lo;
  while (i < (int)left.size() && j < (int)right.size()) {
    if (left[i] <= right[j]) {            // @compare
      a[k++] = left[i++];                 // @take-left
    } else {
      a[k++] = right[j++];                // @take-right
    }
  }
  while (i < (int)left.size()) a[k++] = left[i++];
  while (j < (int)right.size()) a[k++] = right[j++]; // @write
}`,
  },
  heap: {
    javascript: `
function heapSort(a) {
  const n = a.length;                     // @init
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--)
    siftDown(a, i, n);                    // @build
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];      // @extract
    siftDown(a, 0, end);
  }
  return a;                               // @complete
}
function siftDown(a, root, size) {
  while (true) {
    let child = root * 2 + 1;
    if (child >= size) return;
    if (child + 1 < size && a[child] < a[child + 1]) child++; // @sift-compare
    if (a[root] >= a[child]) return;       // @sift-stop
    [a[root], a[child]] = [a[child], a[root]]; // @sift-swap
    root = child;
  }
}`,
    python: `
def heap_sort(a):
    n = len(a)                            # @init
    for i in range(n // 2 - 1, -1, -1):
        sift_down(a, i, n)                # @build
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]       # @extract
        sift_down(a, 0, end)
    return a                              # @complete
def sift_down(a, root, size):
    while True:
        child = root * 2 + 1
        if child >= size: return
        if child + 1 < size and a[child] < a[child + 1]: child += 1 # @sift-compare
        if a[root] >= a[child]: return    # @sift-stop
        a[root], a[child] = a[child], a[root] # @sift-swap
        root = child`,
    cpp: `
void siftDown(vector<int>& a, int root, int size) {
  while (true) {
    int child = root * 2 + 1;
    if (child >= size) return;
    if (child + 1 < size && a[child] < a[child + 1]) ++child; // @sift-compare
    if (a[root] >= a[child]) return;      // @sift-stop
    swap(a[root], a[child]);              // @sift-swap
    root = child;
  }
}
void heapSort(vector<int>& a) {
  int n = a.size();                       // @init
  for (int i = n / 2 - 1; i >= 0; --i) siftDown(a, i, n); // @build
  for (int end = n - 1; end > 0; --end) {
    swap(a[0], a[end]);                   // @extract
    siftDown(a, 0, end);
  }
}                                         // @complete`,
  },
  'linked-list': {
    javascript: `
class Node {
  constructor(value, next = null) {
    this.value = value; this.next = next;
  }
}
function insertHead(head, value) {
  return new Node(value, head);           // @head
}
function insertTail(head, value) {
  const node = new Node(value);
  if (!head) return node;
  let cur = head;
  while (cur.next) cur = cur.next;        // @tail-walk
  cur.next = node;                        // @tail
  return head;
}
function deleteValue(head, value) {
  if (head && head.value === value) return head.next; // @delete-head
  let prev = head;
  while (prev && prev.next && prev.next.value !== value)
    prev = prev.next;                     // @delete-walk
  if (prev && prev.next) prev.next = prev.next.next; // @delete
  return head;
}
function reverseList(head) {
  let prev = null, cur = head;
  while (cur) {
    const next = cur.next;
    cur.next = prev;                      // @reverse-rewire
    prev = cur; cur = next;
  }
  return prev;                            // @complete
}`,
    python: `
class Node:
    def __init__(self, value, nxt=None):
        self.value = value
        self.next = nxt
def insert_head(head, value):
    return Node(value, head)              # @head
def insert_tail(head, value):
    node = Node(value)
    if head is None: return node
    cur = head
    while cur.next:
        cur = cur.next                    # @tail-walk
    cur.next = node                       # @tail
    return head
def delete_value(head, value):
    if head and head.value == value: return head.next # @delete-head
    prev = head
    while prev and prev.next and prev.next.value != value:
        prev = prev.next                  # @delete-walk
    if prev and prev.next:
        prev.next = prev.next.next        # @delete
    return head
def reverse_list(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev                   # @reverse-rewire
        prev, cur = cur, nxt
    return prev                           # @complete`,
    cpp: `
struct Node {
  int value;
  Node* next;
  Node(int v, Node* n = nullptr) : value(v), next(n) {}
};
Node* insertHead(Node* head, int value) {
  return new Node(value, head);           // @head
}
Node* insertTail(Node* head, int value) {
  Node* node = new Node(value);
  if (!head) return node;
  Node* cur = head;
  while (cur->next) cur = cur->next;      // @tail-walk
  cur->next = node;                       // @tail
  return head;
}
Node* deleteValue(Node* head, int value) {
  if (head && head->value == value) return head->next; // @delete-head
  Node* prev = head;
  while (prev && prev->next && prev->next->value != value)
    prev = prev->next;                    // @delete-walk
  if (prev && prev->next) prev->next = prev->next->next; // @delete
  return head;
}
Node* reverseList(Node* head) {
  Node* prev = nullptr;
  while (head) {
    Node* next = head->next;
    head->next = prev;                    // @reverse-rewire
    prev = head; head = next;
  }
  return prev;                            // @complete
}`,
  },
  stack: {
    javascript: `
class Stack {
  items = [];                             // @init
  push(value) {
    this.items.push(value);               // @push
  }
  pop() {
    if (this.items.length === 0) return null; // @empty
    const top = this.items[this.items.length - 1]; // @inspect-pop
    this.items.pop();                     // @pop
    return top;
  }
  peek() {
    return this.items[this.items.length - 1] ?? null;
  }
}`,
    python: `
class Stack:
    def __init__(self):
        self.items = []                   # @init
    def push(self, value):
        self.items.append(value)          # @push
    def pop(self):
        if not self.items: return None    # @empty
        top = self.items[-1]              # @inspect-pop
        self.items.pop()                  # @pop
        return top`,
    cpp: `
class Stack {
  vector<int> items;
public:
  Stack() {}                              // @init
  void push(int value) {
    items.push_back(value);               // @push
  }
  int pop() {
    if (items.empty()) return -1;         // @empty
    int top = items.back();               // @inspect-pop
    items.pop_back();                     // @pop
    return top;
  }
};`,
  },
  queue: {
    javascript: `
class Queue {
  items = [];                             // @init
  enqueue(value) {
    this.items.push(value);               // @enqueue
  }
  dequeue() {
    if (this.items.length === 0) return null; // @empty
    const front = this.items[0];          // @inspect-dequeue
    this.items.shift();                   // @dequeue
    return front;
  }
}`,
    python: `
from collections import deque
class Queue:
    def __init__(self):
        self.items = deque()              # @init
    def enqueue(self, value):
        self.items.append(value)          # @enqueue
    def dequeue(self):
        if not self.items: return None    # @empty
        front = self.items[0]             # @inspect-dequeue
        self.items.popleft()              # @dequeue
        return front`,
    cpp: `
class Queue {
  deque<int> items;
public:
  Queue() {}                              // @init
  void enqueue(int value) {
    items.push_back(value);               // @enqueue
  }
  int dequeue() {
    if (items.empty()) return -1;         // @empty
    int front = items.front();            // @inspect-dequeue
    items.pop_front();                    // @dequeue
    return front;
  }
};`,
  },
  bst: {
    javascript: `
class Node {
  constructor(value) {
    this.value = value; this.left = null; this.right = null;
  }
}
function insert(root, value) {
  if (!root) return new Node(value);      // @insert-attach
  if (value < root.value)
    root.left = insert(root.left, value); // @insert-descend
  else
    root.right = insert(root.right, value);
  return root;
}
function search(root, value) {
  if (!root) return false;                // @search-miss
  if (root.value === value) return true;  // @search-found
  return value < root.value
    ? search(root.left, value)            // @search-descend
    : search(root.right, value);
}
function preorder(node, out) {
  if (!node) return;
  out.push(node.value);                   // @preorder-visit
  preorder(node.left, out); preorder(node.right, out);
}
function inorder(node, out) {
  if (!node) return;
  inorder(node.left, out);
  out.push(node.value);                   // @inorder-visit
  inorder(node.right, out);
}
function postorder(node, out) {
  if (!node) return;
  postorder(node.left, out); postorder(node.right, out);
  out.push(node.value);                   // @postorder-visit
}`,
    python: `
class Node:
    def __init__(self, value):
        self.value = value
        self.left = self.right = None
def insert(root, value):
    if root is None: return Node(value)   # @insert-attach
    if value < root.value:
        root.left = insert(root.left, value) # @insert-descend
    else:
        root.right = insert(root.right, value)
    return root
def search(root, value):
    if root is None: return False         # @search-miss
    if root.value == value: return True   # @search-found
    if value < root.value:
        return search(root.left, value)   # @search-descend
    return search(root.right, value)
def preorder(node, out):
    if node:
        out.append(node.value)            # @preorder-visit
        preorder(node.left, out); preorder(node.right, out)
def inorder(node, out):
    if node:
        inorder(node.left, out)
        out.append(node.value)            # @inorder-visit
        inorder(node.right, out)
def postorder(node, out):
    if node:
        postorder(node.left, out); postorder(node.right, out)
        out.append(node.value)            # @postorder-visit`,
    cpp: `
struct Node {
  int value;
  Node *left, *right;
  Node(int v) : value(v), left(nullptr), right(nullptr) {}
};
Node* insert(Node* root, int value) {
  if (!root) return new Node(value);      // @insert-attach
  if (value < root->value)
    root->left = insert(root->left, value); // @insert-descend
  else
    root->right = insert(root->right, value);
  return root;
}
bool search(Node* root, int value) {
  if (!root) return false;                // @search-miss
  if (root->value == value) return true;  // @search-found
  return value < root->value
    ? search(root->left, value)           // @search-descend
    : search(root->right, value);
}
void preorder(Node* node, vector<int>& out) {
  if (!node) return;
  out.push_back(node->value);             // @preorder-visit
  preorder(node->left, out); preorder(node->right, out);
}
void inorder(Node* node, vector<int>& out) {
  if (!node) return;
  inorder(node->left, out);
  out.push_back(node->value);             // @inorder-visit
  inorder(node->right, out);
}
void postorder(Node* node, vector<int>& out) {
  if (!node) return;
  postorder(node->left, out); postorder(node->right, out);
  out.push_back(node->value);             // @postorder-visit
}`,
  },
  avl: {
    javascript: `
function insert(root, value) {
  if (!root) return new Node(value);      // @attach
  if (value < root.value)
    root.left = insert(root.left, value); // @descend
  else
    root.right = insert(root.right, value);
  updateHeight(root);                     // @update-height
  const bf = balanceFactor(root);
  if (bf > 1 && value < root.left.value)
    return rotateRight(root);             // @ll
  if (bf < -1 && value > root.right.value)
    return rotateLeft(root);              // @rr
  if (bf > 1 && value > root.left.value) {
    root.left = rotateLeft(root.left);    // @lr-first
    return rotateRight(root);             // @lr-second
  }
  if (bf < -1 && value < root.right.value) {
    root.right = rotateRight(root.right); // @rl-first
    return rotateLeft(root);              // @rl-second
  }
  return root;                            // @complete
}                                         // @complete`,
    python: `
def insert(root, value):
    if root is None: return Node(value)   # @attach
    if value < root.value:
        root.left = insert(root.left, value) # @descend
    else:
        root.right = insert(root.right, value)
    update_height(root)                   # @update-height
    bf = balance_factor(root)
    if bf > 1 and value < root.left.value:
        return rotate_right(root)         # @ll
    if bf < -1 and value > root.right.value:
        return rotate_left(root)          # @rr
    if bf > 1:
        root.left = rotate_left(root.left) # @lr-first
        return rotate_right(root)         # @lr-second
    if bf < -1:
        root.right = rotate_right(root.right) # @rl-first
        return rotate_left(root)          # @rl-second
    return root                           # @complete`,
    cpp: `
Node* insert(Node* root, int value) {
  if (!root) return new Node(value);      // @attach
  if (value < root->value)
    root->left = insert(root->left, value); // @descend
  else
    root->right = insert(root->right, value);
  updateHeight(root);                     // @update-height
  int bf = balanceFactor(root);
  if (bf > 1 && value < root->left->value)
    return rotateRight(root);             // @ll
  if (bf < -1 && value > root->right->value)
    return rotateLeft(root);              // @rr
  if (bf > 1) {
    root->left = rotateLeft(root->left);  // @lr-first
    return rotateRight(root);             // @lr-second
  }
  if (bf < -1) {
    root->right = rotateRight(root->right); // @rl-first
    return rotateLeft(root);              // @rl-second
  }
  return root;                            // @complete
}                                         // @complete`,
  },
  graph: {
    javascript: `
function bfs(graph, start) {
  const q = [start], seen = new Set([start]); // @bfs-init
  const order = [];
  while (q.length) {
    const u = q.shift();                  // @bfs-dequeue
    order.push(u);                        // @bfs-visit
    for (const v of graph[u]) {
      if (!seen.has(v)) {
        seen.add(v); q.push(v);           // @bfs-enqueue
      }
    }
  }
  return order;                           // @bfs-complete
}
function dfs(u, graph, seen, order) {
  seen.add(u); order.push(u);             // @dfs-visit
  for (const v of graph[u]) {
    if (!seen.has(v)) dfs(v, graph, seen, order); // @dfs-descend
  }
  return order;                           // @dfs-backtrack
}`,
    python: `
from collections import deque
def bfs(graph, start):
    q = deque([start]); seen = {start}    # @bfs-init
    order = []
    while q:
        u = q.popleft()                   # @bfs-dequeue
        order.append(u)                   # @bfs-visit
        for v in graph[u]:
            if v not in seen:
                seen.add(v); q.append(v)  # @bfs-enqueue
    return order                          # @bfs-complete
def dfs(u, graph, seen, order):
    seen.add(u); order.append(u)          # @dfs-visit
    for v in graph[u]:
        if v not in seen:
            dfs(v, graph, seen, order)    # @dfs-descend
    return order                          # @dfs-backtrack`,
    cpp: `
vector<int> bfs(vector<vector<int>>& g, int start) {
  queue<int> q; vector<int> order;
  vector<bool> seen(g.size()); seen[start] = true; q.push(start); // @bfs-init
  while (!q.empty()) {
    int u = q.front(); q.pop();           // @bfs-dequeue
    order.push_back(u);                   // @bfs-visit
    for (int v : g[u]) if (!seen[v]) {
      seen[v] = true; q.push(v);          // @bfs-enqueue
    }
  }
  return order;                           // @bfs-complete
}
void dfs(int u, vector<vector<int>>& g, vector<bool>& seen, vector<int>& order) {
  seen[u] = true; order.push_back(u);     // @dfs-visit
  for (int v : g[u]) if (!seen[v]) dfs(v, g, seen, order); // @dfs-descend
}                                         // @dfs-backtrack`,
  },
};

const GROUP_BY_ALGORITHM: Record<AlgorithmId, CodeGroupId> = {
  'bubble-sort': 'bubble',
  'selection-sort': 'selection',
  'insertion-sort': 'insertion',
  'quick-sort': 'quick',
  'merge-sort': 'merge',
  'heap-sort': 'heap',
  'linked-list': 'linked-list',
  stack: 'stack',
  queue: 'queue',
  'bst-search': 'bst',
  'bst-insert': 'bst',
  'bst-preorder': 'bst',
  'bst-inorder': 'bst',
  'bst-postorder': 'bst',
  'avl-insert': 'avl',
  'graph-bfs': 'graph',
  'graph-dfs': 'graph',
};

const parsedGroups = new Map<
  CodeGroupId,
  Readonly<Record<CodeLanguage, ParsedVariant>>
>();

function getParsedGroup(group: CodeGroupId): Readonly<Record<CodeLanguage, ParsedVariant>> {
  const cached = parsedGroups.get(group);
  if (cached) return cached;

  const parsed = {
    javascript: parseVariant('javascript', rawCode[group].javascript),
    python: parseVariant('python', rawCode[group].python),
    cpp: parseVariant('cpp', rawCode[group].cpp),
  } as const;
  parsedGroups.set(group, parsed);
  return parsed;
}

export function getCodeVariants(algorithmId: AlgorithmId): readonly CodeVariant[] {
  const group = getParsedGroup(GROUP_BY_ALGORITHM[algorithmId]);
  return [
    group.javascript.variant,
    group.python.variant,
    group.cpp.variant,
  ];
}

export function getCodeLine(
  algorithmId: AlgorithmId,
  marker: string,
): CodeLineReference {
  const group = getParsedGroup(GROUP_BY_ALGORITHM[algorithmId]);
  const fallback = 1;
  return {
    javascript: group.javascript.markers[marker] ?? fallback,
    python: group.python.markers[marker] ?? fallback,
    cpp: group.cpp.markers[marker] ?? fallback,
  };
}
